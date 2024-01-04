type DebouncedFunction<T extends (...args: any[]) => any> = (...args: Parameters<T>) => void;

function debounce<T extends (...args: any[]) => any>(func: T, delay: number): DebouncedFunction<T> {
  let timeoutId: number;

  return function (...args: Parameters<T>) {
    const context = this;
    
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
}

export { debounce }