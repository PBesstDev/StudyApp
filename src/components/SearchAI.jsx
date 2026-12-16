// Exporting a button for the Search components form. This button is external, because it is meant to be a bit prettier.
// This button is used to trigger a semantic search using AI, allowing users to find cards based on meaning rather than exact keywords.

export default function SearchAIButton({ handleClick }) {
  return (
      <button
        type="button"
        className="ai-search-button"
        onClick={handleClick}
        aria-label="Smart search (AI)"
        title="Smart search: finds cards by meaning, not exact words"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M11 4l2.2 6.6L20 13l-6.8 2.4L11 22l-2.2-6.6L2 13l6.8-2.4z" />
          <path className="spark" d="M19 1l.8 2.2L22 4l-2.2.8L19 7l-.8-2.2L16 4l2.2-.8z" />
        </svg>
      </button>
  )
};