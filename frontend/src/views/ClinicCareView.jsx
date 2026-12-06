function ClinicCareView({ markup }) {
  return (
    <>
      <div id="app" dangerouslySetInnerHTML={{ __html: markup }} />
      <div
        id="toast-container"
        className="fixed bottom-5 right-5 z-[2000] flex flex-col gap-2 max-w-md w-full pointer-events-none px-4 sm:px-0"
      />
      <div id="overlay-root" />
    </>
  );
}

export default ClinicCareView;
