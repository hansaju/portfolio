/** Room beside the badge for the corner layout. Keep in step with the `wide` variant in app/globals.css. */
export const WIDE_QUERY = "(min-width: 1024px) and (min-aspect-ratio: 5/4)";

/** Everything else: phones, tablets and narrow windows get the badge alone. */
export const COMPACT_QUERY = `not all and ${WIDE_QUERY}`;
