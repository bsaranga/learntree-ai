import re
from bs4 import BeautifulSoup

def normalize_text(raw_text):
    # Remove newlines, tabs, and extra spaces
    normalized_text = re.sub(r'\s+', ' ', raw_text).strip()
    return normalized_text

def split_text_by_tables(text):
    # Parse the HTML content using BeautifulSoup
    soup = BeautifulSoup(text, 'html.parser')
    
    # Function to recursively extract table contents and non-table parts
    def extract_content(node):
        result = []
        for child in node.children:
            if child.name == 'table':
                # If the child is a table, append the entire table's HTML
                result.append(str(child))
            else:
                # If it's not a table, recursively check for more content
                if hasattr(child, 'children'):
                    result.extend(extract_content(child))
                else:
                    # If it's plain text, append the text
                    text = child.strip()
                    if text:
                        result.append(text)
        return result
    
    # Start extraction from the top-level parsed HTML
    return extract_content(soup)




def split_text_by_sentence(text):
    """
    Splits text into sentences using regex.
    Handles punctuation like periods, exclamation marks, and question marks.
    """
    sentence_endings = re.compile(r'(?<=[.!?]) +')
    return sentence_endings.split(text)

def chunk_sentences(sentences, max_words):
    """
    Groups sentences into chunks such that no chunk exceeds the max_words limit.
    """
    chunks = []
    current_chunk = []
    current_word_count = 0

    for sentence in sentences:
        word_count = len(sentence.split())
        
        if current_word_count + word_count <= max_words:
            # Add sentence to the current chunk
            current_chunk.append(sentence)
            current_word_count += word_count
        else:
            # If adding the sentence exceeds the word count, finalize the current chunk
            chunks.append(' '.join(current_chunk))
            # Start a new chunk with the current sentence
            current_chunk = [sentence]
            current_word_count = word_count
    
    # Add any remaining sentences as the last chunk
    if current_chunk:
        chunks.append(' '.join(current_chunk))

    return chunks

def chunk_array(input_array, max_words, html_elements):
    """
    Splits text elements in the input array into chunks of max_words size while
    preserving HTML elements (like 'table', 'img', etc.) which should not be chunked.

    :param input_array: List of strings where some may be HTML elements.
    :param max_words: Maximum number of words per chunk for text elements.
    :param html_elements: List of HTML element tags to exclude from chunking.
    :return: List of chunks (text chunks or HTML elements).
    """
    result = []
    
    for element in input_array:
        # Check if the element is an HTML element (matching an HTML tag pattern)
        is_html = any(re.match(f'<{tag}.*?>', element) for tag in html_elements)
        
        if is_html:
            # Don't split the HTML elements, just append them to the result as they are
            result.append(element)
        else:
            # For non-HTML elements, split the text by sentences first
            sentences = split_text_by_sentence(element)
            # Then group sentences into chunks based on the max word count
            result.extend(chunk_sentences(sentences, max_words))
    
    return result