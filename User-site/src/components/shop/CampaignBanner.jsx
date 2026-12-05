import { assetUrl } from '@/utils/assets';
import useUiStore from '@/stores/uiStore';

export default function CampaignBanner({ image } = {}) {
  const openModal = useUiStore((s) => s.openModal);

  return (
    <a
      className="camp"
      href="#"
      onClick={(e) => { e.preventDefault(); openModal('enquiry'); }}
    >
      <img loading="lazy" src={assetUrl(image, 'l') || undefined} alt="" />
      <div className="tx">
        <small style={{ letterSpacing: '.2em', textTransform: 'uppercase', fontSize: '10px', color: 'var(--gold2)' }}>
          Made for you
        </small>
        <b>Design it <em>your way</em></b>
        <span className="lnk" style={{ color: '#fff', marginTop: '6px' }}>
          Book a consultation{' '}
          <svg className="i s" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </span>
      </div>
    </a>
  );
}
