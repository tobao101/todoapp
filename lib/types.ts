export interface CheckItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface WordEntry {
  id: string;
  word: string;
  items: CheckItem[];
  createdAt: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}
