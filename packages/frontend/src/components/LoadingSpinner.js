const LoadingSpinner = () => {
  return (
    <div className="flex size-full items-center justify-center">
      <div className="size-12 animate-spin rounded-full border-[5px] border-solid border-line border-t-brand motion-reduce:animate-none"></div>
    </div>
  );
};

export default LoadingSpinner;
