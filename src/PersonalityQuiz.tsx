import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Avatar } from './art';
import { questions, quirkQuestion, quizResult, type QuizResult } from './personalityQuiz';

type Props = { onAdd: (result: QuizResult) => void; onEdit: (result: QuizResult) => void };

export default function PersonalityQuiz({ onAdd, onEdit }: Props) {
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizResult>();
  const step = answers.length;
  const total = questions.length + 1;
  const last = step === questions.length;
  const options = last ? quirkQuestion.options : questions[step].options.map(o => o.text);

  if (result) return <div className="quiz-result">
    <span className="person-avatar"><Avatar person={{ ...result, id: 'quiz' }}/></span>
    <small>{result.type}</small>
    <h2>{result.name}</h2>
    <p className="quiz-line">{result.line}</p>
    <p>{result.bio}</p>
    <button className="primary-btn full-btn" onClick={() => onAdd(result)}>加入聊天室</button>
    <button className="cast-cancel" onClick={() => onEdit(result)}>先修改再加入</button>
    <button className="cast-cancel" onClick={() => { setAnswers([]); setResult(undefined); }}><RefreshCw size={15}/>重新測驗</button>
  </div>;

  return <div className="quiz">
    <div className="quiz-progress" role="progressbar" aria-label="測驗進度" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1}><i style={{ width: `${(step + 1) / total * 100}%` }}/></div>
    <small>第 {step + 1} 題，共 {total} 題</small>
    <h2>{last ? quirkQuestion.ask : questions[step].ask}</h2>
    <div className="quiz-options">{options.map((text, i) => <button key={text} onClick={() => last ? setResult(quizResult(answers, text)) : setAnswers([...answers, i])}>{text}</button>)}</div>
    {step > 0 && <button className="cast-cancel" onClick={() => setAnswers(answers.slice(0, -1))}>回上一題</button>}
  </div>;
}
