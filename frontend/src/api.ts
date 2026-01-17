const API_BASE_URL = 'http://127.0.0.1:8000';

export interface WordWeight {
  word: string;
  weight: number;
}

export interface AnalyzeResponse {
  words: WordWeight[];
  article_summary: string; // must match backend
}

export async function analyzeArticle(url: string): Promise<AnalyzeResponse> {
  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    throw new Error('Failed to analyze article');
  }

  return response.json();
}
