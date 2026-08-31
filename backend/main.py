from fastapi import FastAPI, UploadFile, File, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
from document_utils import extract_text
from chunking_utils import chunk_text, count_tokens
from vector_store import embed_and_store, search_similar_chunks, collection
from auth import verify_login, verify_token
import shutil
import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


class ChatRequest(BaseModel):
    message: str
    top_k: int = 3


class LoginRequest(BaseModel):
    username: str
    password: str


@app.get("/")
def read_root():
    return {"status": "Backend is running"}


@app.post("/login")
def login(request: LoginRequest):
    token = verify_login(request.username, request.password)
    return {"token": token}


@app.post("/upload")
async def upload_document(file: UploadFile = File(...), authorized: bool = Depends(verify_token)):
    file_path = f"uploads/{file.filename}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        text = extract_text(file_path, file.filename)
    except ValueError as e:
        return {"error": str(e)}

    chunks = chunk_text(text, chunk_size=500, chunk_overlap=50)
    stored_count = embed_and_store(chunks, file.filename)

    return {
        "filename": file.filename,
        "total_characters": len(text),
        "total_tokens": count_tokens(text),
        "num_chunks": len(chunks),
        "chunks_stored_in_vector_db": stored_count
    }


@app.get("/documents")
def list_documents():
    all_data = collection.get()
    filenames = sorted(set(m.get("source") for m in all_data.get("metadatas", []) if m.get("source")))
    return {"documents": filenames}


@app.get("/search")
def search(query: str):
    results = search_similar_chunks(query, top_k=3)
    return results


@app.post("/chat")
def chat(request: ChatRequest):
    results = search_similar_chunks(request.message, top_k=request.top_k)

    retrieved_docs = results.get("documents", [[]])[0]
    retrieved_metadata = results.get("metadatas", [[]])[0]

    if retrieved_docs:
        context_parts = []
        for doc, meta in zip(retrieved_docs, retrieved_metadata):
            source = meta.get("source", "unknown")
            context_parts.append(f"[Source: {source}]\n{doc}")
        context_text = "\n\n---\n\n".join(context_parts)
    else:
        context_text = "No relevant documents found."

    system_prompt = (
        "You are a helpful assistant that answers questions using ONLY the provided context. "
        "If the answer is not in the context, say you don't have enough information. "
        "Always mention which source document you used."
    )

    user_prompt = f"""Context:
{context_text}

Question: {request.message}

Answer based only on the context above."""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
    )

    return {
        "reply": response.choices[0].message.content,
        "sources": [meta.get("source") for meta in retrieved_metadata]
    }