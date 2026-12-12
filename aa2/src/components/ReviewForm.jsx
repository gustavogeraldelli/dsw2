import { useState } from 'react';

export default function ReviewForm({ placeId, onSaved }) {
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');

  async function sendReview(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    setSending(true);
    setMessage('');

    try {
      const response = await fetch(`/api/lugares/${encodeURIComponent(placeId)}/avaliacoes`, {
        method: 'POST',
        body: data
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || 'Não foi possível enviar a avaliação.');
        return;
      }

      onSaved(result);
      form.reset();
      setMessage('Avaliação enviada.');
    }
    catch {
      setMessage('Não foi possível enviar a avaliação. Tente novamente.');
    }
    finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={sendReview} className="mt-6 rounded-lg border border-gray-200 bg-white p-5">
      <h3 className="text-xl font-bold">Escrever avaliação</h3>
      <fieldset disabled={sending} className="mt-4 space-y-4">
        <div>
          <label htmlFor="review-author" className="block font-bold">Nome</label>
          <input id="review-author" name="autor" required maxLength={80} className="mt-2 block w-full rounded border border-gray-200 p-2" />
        </div>
        <div>
          <label htmlFor="review-rating" className="block font-bold">Nota</label>
          <select id="review-rating" name="nota" defaultValue="" required>
            <option value="" disabled>Escolha uma nota</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>
        <div>
          <label htmlFor="review-comment" className="block font-bold">Comentário</label>
          <textarea id="review-comment" name="comentario" required maxLength={500} rows={3} className="mt-2 block w-full rounded border border-gray-200 p-2"></textarea>
        </div>
        <div>
          <label htmlFor="review-photo" className="block font-bold">Foto (opcional)</label>
          <input id="review-photo" type="file" name="foto" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-sm" />
          <p className="mt-1 text-sm">JPG, PNG ou WebP de até 5 MB.</p>
        </div>
        <button type="submit" className="rounded-lg bg-bora px-4 py-2 font-bold text-white">
          {sending ? 'Enviando...' : 'Enviar avaliação'}
        </button>
      </fieldset>
      {message && <p className="mt-3">{message}</p>}
    </form>
  );
}
