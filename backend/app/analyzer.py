import nltk
import ssl
from sklearn.feature_extraction.text import TfidfVectorizer
from typing import List, Dict
import re

# Fix SSL certificate issue for NLTK downloads
try:
    _create_unverified_https_context = ssl._create_unverified_context
except AttributeError:
    pass
else:
    ssl._create_default_https_context = _create_unverified_https_context

# Download required NLTK data
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

from nltk.corpus import stopwords

def analyze_text(text: str, max_words: int = 50) -> List[Dict[str, float]]:
    """
    Analyze text and extract important keywords using TF-IDF.
    Returns a list of words with their weights.
    """
    if not text:
        return []
    
    # Clean text
    text = text.lower()
    text = re.sub(r'[^a-z\s]', ' ', text)
    
    # Get English stopwords
    stop_words = set(stopwords.words('english'))
    
    # Add common words that aren't meaningful
    stop_words.update(['said', 'says', 'would', 'could', 'also', 'may', 'might'])
    
    # TF-IDF vectorization
    vectorizer = TfidfVectorizer(
        max_features=max_words,
        stop_words=list(stop_words),
        ngram_range=(1, 2)
    )
    
    try:
        tfidf_matrix = vectorizer.fit_transform([text])
        feature_names = vectorizer.get_feature_names_out()
        scores = tfidf_matrix.toarray()[0]
        
        # Create word-weight pairs
        word_weights = [
            {"word": word, "weight": float(score)}
            for word, score in zip(feature_names, scores)
            if score > 0
        ]
        
        # Sort by weight descending
        word_weights.sort(key=lambda x: x['weight'], reverse=True)
        
        return word_weights[:max_words]
        
    except Exception as e:
        print(f"Error analyzing text: {e}")
        return []