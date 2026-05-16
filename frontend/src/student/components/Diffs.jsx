import { diffChars } from 'diff';

export const getHighlightedDiff = (expected, actual) => {
  const diff = diffChars(expected, actual);
  return diff.map((part, index) => {
    const style = part.added
      ? { backgroundColor: 'lightgreen' }
      : part.removed
      ? { backgroundColor: 'lightcoral' }
      : {};
    return (
      <span key={index} style={style}>
        {part.value}
      </span>
    );
  });
};