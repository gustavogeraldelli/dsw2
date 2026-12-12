import { stars } from './Rating';

export default function Review({ review }) {
  return (
    <article className="rounded-lg border border-gray-200 bg-white p-5">
      <h3 className="font-bold">{review.author}</h3>
      <p className="my-2">
        <span className="text-orange-700">{stars(review.rating)}</span> {review.rating}/5
      </p>
      <p className="break-words">{review.comment}</p>
      {review.photo && (
        <figure className="mt-4">
          <img src={review.photo} alt={review.photoAlt} className="h-24 w-40 rounded object-cover" />
        </figure>
      )}
    </article>
  );
}
