import { useEffect } from 'react';

/**
 * Custom hook that fires a callback when a click is detected outside the referenced element(s).
 * @param {React.RefObject | React.RefObject[]} ref - Single ref or array of refs to monitor.
 * @param {Function} handler - Callback function to invoke on outside click.
 */
export const useClickOutside = (ref, handler) => {
  useEffect(() => {
    const listener = (event) => {
      const refs = Array.isArray(ref) ? ref : [ref];

      // Do nothing if clicking ref's element or descendent elements
      const isInside = refs.some((r) => {
        return r.current && r.current.contains(event.target);
      });

      if (isInside) {
        return;
      }

      handler(event);
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
};

export default useClickOutside;