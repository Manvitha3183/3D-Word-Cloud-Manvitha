from typing import List, Dict, Tuple
from nltk.corpus import stopwords, wordnet
from nltk.stem import WordNetLemmatizer
from collections import Counter
import re

# Initialize lemmatizer and stopwords
lemmatizer = WordNetLemmatizer()
stop_words = set(stopwords.words('english'))

def clean_text(text: str) -> List[str]:
    # Lowercase and remove non-alphabetic characters
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    words = text.split()
    
    # Remove stopwords and lemmatize
    cleaned = [lemmatizer.lemmatize(w) for w in words if w not in stop_words and len(w) > 2]
    return cleaned

def analyze_text(text: str, max_words: int = 50) -> List[Dict[str, float]]:
    """
    Returns a list of dictionaries: {word: str, weight: float}
    """
    words = clean_text(text)
    
    if not words:
        return []

    # Count frequencies
    freq = Counter(words)
    most_common = freq.most_common(max_words)

    # Normalize weights to 0.5–1.5 for display
    max_count = most_common[0][1]
    min_count = most_common[-1][1]

    results = []
    for word, count in most_common:
        weight = 0.5 + (count - min_count) / (max_count - min_count + 1e-6)  # avoid div by zero
        results.append({"word": word, "weight": weight})

    return results
