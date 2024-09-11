import re

def normalize_text(raw_text):
    # Remove newlines, tabs, and extra spaces
    normalized_text = re.sub(r'\s+', ' ', raw_text).strip()
    return normalized_text

def split_text_into_chunks(text, max_chunk_size=1000):
    # Use regular expressions to split text on sentence endings (periods, question marks, exclamations)
    sentence_endings = r'(?<=\.)|(?<=\!)|(?<=\?)'
    
    # Split text into sentences
    sentences = re.split(sentence_endings, text)
    
    chunks = []
    current_chunk = ""
    
    for sentence in sentences:
        sentence = sentence.strip()  # Remove leading/trailing spaces
        if len(current_chunk) + len(sentence) + 1 <= max_chunk_size:
            current_chunk += " " + sentence
        else:
            chunks.append(current_chunk.strip())
            current_chunk = sentence

    if current_chunk:
        chunks.append(current_chunk.strip())  # Append the last chunk
    
    return chunks
