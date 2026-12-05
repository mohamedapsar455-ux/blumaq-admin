import MediaImage from '@/components/ui/MediaImage';
import useUiStore from '@/stores/uiStore';

export default function FourCs({ cards = [] } = {}) {
  const openModal = useUiStore((s) => s.openModal);

  function handleClick(e) {
    e.preventDefault();
    openModal('enquiry');
  }

  return (
    <section className="sec">
      <div className="wrap shr" data-up>
        <div>
          <span className="k">Know your diamond</span>
          <h2>The <em>4Cs</em>, simply explained</h2>
        </div>
      </div>
      <div className="know">
        {cards.map((c) => (
          <a key={c.label} href="#" onClick={handleClick}>
            <MediaImage asset={c.image} variant="m" alt={c.label} loading="lazy" />
          </a>
        ))}
      </div>
    </section>
  );
}
