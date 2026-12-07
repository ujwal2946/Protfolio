export function PortfolioLoading({ startup = false }: { startup?: boolean }) {
  return <div className={`portfolio-loading${startup ? " portfolio-startup" : ""}`} role="status" aria-live="polite" aria-label="Loading Ujwal Sree's portfolio">
    <div className="loading-skeleton" aria-hidden="true">
      <div className="loading-nav"><span/><span/><span/></div>
      <div className="loading-hero"><div><i/><i/><i/><div className="loading-actions"><b/><b/></div></div><div className="loading-picture"/></div>
      <div className="loading-cards"><div/><div/><div/></div>
    </div>
    <div className="loading-center">
      <div className="loading-orbit" aria-hidden="true">
        <div className="loading-cube">
          {['front', 'back', 'right', 'left', 'top', 'bottom'].map(face => <span key={face} className={`cube-face cube-${face}`}><i/></span>)}
        </div>
        <div className="loading-shadow"/>
      </div>
      <p className="loading-name">Ujwal <em>Sree.</em></p>
      <p className="loading-message">Preparing your experience</p>
      <div className="loading-track" aria-hidden="true"><span/></div>
    </div>
  </div>;
}
