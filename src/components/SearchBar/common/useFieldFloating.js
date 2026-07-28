import { useFloating, offset, flip, shift, useMergeRefs } from "@floating-ui/react";

// Positions a search-bar field's dropdown/calendar/traveller panel relative
// to the field, flipping above and shifting inside the viewport when there's
// no room below (e.g. a field near the bottom of the screen).
export default function useFieldFloating(fieldRef) {
  const { refs, floatingStyles } = useFloating({
    placement: "bottom-start",
    middleware: [flip(), shift(), offset(8)],
  });

  // fieldRef is still needed by the search bar's outside-click handler, so
  // merge it with floating-ui's own reference ref instead of replacing it.
  const referenceRef = useMergeRefs([fieldRef, refs.setReference]);

  return { referenceRef, floatingRef: refs.setFloating, floatingStyles };
}
