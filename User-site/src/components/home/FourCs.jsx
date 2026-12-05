import useUiStore from '@/stores/uiStore';

const CARDS = [
  { img: '/assets/b/4c-cut.webp', alt: 'cut' },
  { img: '/assets/b/4c-colour.webp', alt: 'colour' },
  { img: '/assets/b/4c-clarity.webp', alt: 'clarity' },
  { img: '/assets/b/4c-carat.webp', alt: 'carat' },
];

export default function FourCs() {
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
        {CARDS.map((c) => (
          <a key={c.alt} href="#" onClick={handleClick}>
            <img src={c.img} alt={c.alt} loading="lazy" />
          </a>
        ))}
      </div>
    </section>
  );
}
