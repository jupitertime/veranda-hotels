import { useState } from 'react';
import RatingStars from '@/shared/ui/RatingStars/RatingStars';

type Props = {
  initialRating?: number;
  initialComment?: string;
  submitText?: string;
  onSubmit: (data: { rating: number; comment: string }) => void;
  disabled?: boolean;
};

export default function ReviewForm({
  initialRating = 5,
  initialComment = '',
  submitText = 'Отправить',
  onSubmit,
  disabled = false,
}: Props) {
  const [rating, setRating] = useState<number>(initialRating);
  const [comment, setComment] = useState<string>(initialComment);

  // Валидация: минимум 50 символов (как на сервере), максимум 1000
  const valid = Number.isInteger(rating) && rating >= 1 && rating <= 5 && comment.trim().length >= 50 && comment.trim().length <= 1000;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid || disabled) return;
        onSubmit({ rating, comment: comment.trim() });
      }}
      className="flex flex-col gap-4"
    >
      <div>
        <div className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Оценка</div>
        <RatingStars value={rating} onChange={(v) => setRating(v)} size={28} />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="review-comment" className="text-sm font-medium text-slate-700 dark:text-slate-300">
          Комментарий
        </label>
        <textarea
          id="review-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={5}
          placeholder="Поделитесь впечатлениями (минимум 50 символов)"
          className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
          maxLength={1000}
        />
        <div className={`text-xs ${comment.trim().length < 50 ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>
          {comment.trim().length}/1000 символов (минимум 50)
        </div>
      </div>
      <button
        type="submit"
        disabled={!valid || disabled}
        className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
          valid && !disabled
            ? 'bg-primary hover:bg-primary/90 text-slate-900 cursor-pointer'
            : 'bg-slate-400 dark:bg-slate-600 text-slate-600 dark:text-slate-400 cursor-not-allowed'
        }`}
      >
        {submitText}
      </button>
    </form>
  );
}


