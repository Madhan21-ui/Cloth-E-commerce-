


const images = {
    hero: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&q=85",
    fashion: "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=1000&q=85",
    style: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&q=85",
    boutique: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400&q=85",
};

const values = [
    {
        number: "01",
        title: "Style for Every Woman",
        text: "We believe every woman deserves to feel confident and beautiful. We celebrate different styles, personalities and occasions.",
        icon: "✿",
    },
    {
        number: "02",
        title: "Quality That Matters",
        text: "We focus on clothing that looks beautiful, feels comfortable and fits naturally into everyday life.",
        icon: "◇",
    },
    {
        number: "03",
        title: "Customer Comes First",
        text: "We value every customer and want every visit to be welcoming, enjoyable and memorable.",
        icon: "♡",
    },
];

const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap');

.sd-about-page {
  --pink: #e6008d;
  --rose: #c81050;
  --navy: #17346b;
  --navy-dark: #0d2148;
  --blush: #fff5f9;
  --blush-deep: #fdeaf2;
  --text: #27334b;
  --muted: #657087;
  font-family: 'DM Sans', sans-serif;
  color: var(--text);
  background: #fff;
  overflow: hidden;
  line-height: 1.7;
}

.sd-about-page * { box-sizing: border-box; }
.sd-about-page img { display: block; width: 100%; height: 100%; object-fit: cover; }
.sd-about-page a { text-decoration: none; }
.sd-about-page h1, .sd-about-page h2, .sd-about-page h3 {
  font-family: 'Playfair Display', Georgia, serif;
}
.sd-about-page p { color: var(--muted); }
.sd-about-page em { color: var(--pink); font-weight: 500; }

.sd-about-image {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--blush-deep);
}
.sd-about-image img { transition: transform .7s ease; }
.sd-about-image:hover img { transform: scale(1.04); }

.sd-about-kicker {
  display: inline-block;
  margin-bottom: 17px;
  color: var(--rose);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2.4px;
}

/* HERO */
.sd-about-hero {
  min-height: 590px;
  position: relative;
  display: flex;
  align-items: center;
  background: var(--navy-dark);
}
.sd-about-hero-image {
  position: absolute;
  inset: 0;
  opacity: .55;
}
.sd-about-hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(13,33,72,.96), rgba(23,52,107,.76) 54%, rgba(13,33,72,.25));
}
.sd-about-hero-content {
  position: relative;
  z-index: 2;
  width: min(1250px, calc(100% - 80px));
  margin: auto;
  padding: 100px 0;
}
.sd-about-eyebrow {
  color: #ffb5d5;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 3px;
}
.sd-about-hero h1 {
  max-width: 850px;
  margin: 25px 0;
  color: white;
  font-size: clamp(44px, 6.5vw, 78px);
  line-height: 1.12;
  letter-spacing: -1.8px;
}
.sd-about-hero h1 em { color: #ff83bc; }
.sd-about-hero-content > p {
  max-width: 570px;
  margin-bottom: 32px;
  color: #f2eaf1;
  font-size: 15px;
  line-height: 1.9;
}
.sd-about-button {
  display: inline-flex;
  min-height: 50px;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 0 23px;
  background: var(--rose);
  color: white !important;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.2px;
  transition: .25s;
}
.sd-about-button:hover { background: var(--pink); transform: translateY(-2px); }
.sd-about-button span { font-size: 18px; }

.sd-about-hero-label {
  position: absolute;
  right: 8%;
  bottom: 45px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  color: white;
  line-height: 1.1;
}
.sd-about-hero-label span { font-size: 13px; font-weight: 700; }
.sd-about-hero-label strong { color: #ff83bc; font-size: 36px; font-weight: 800; }
.sd-about-hero-label small { margin-top: 6px; font-size: 8px; letter-spacing: 2px; }

/* INTRODUCTION */
.sd-about-intro {
  width: min(1150px, calc(100% - 70px));
  margin: auto;
  padding: 120px 0;
  display: grid;
  grid-template-columns: .55fr 1fr;
  gap: 80px;
}
.sd-about-intro-label {
  display: flex;
  align-items: flex-start;
  gap: 15px;
  color: var(--rose);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}
.sd-about-intro-label div { width: 40px; height: 2px; margin-top: 8px; background: var(--pink); }
.sd-about-intro-content h2 {
  margin: 0 0 24px;
  color: var(--navy);
  font-size: clamp(38px, 5vw, 58px);
  line-height: 1.15;
}
.sd-about-intro-content > p {
  max-width: 680px;
  margin-bottom: 17px;
  font-size: 14px;
  line-height: 2;
}
.sd-about-signature {
  display: flex;
  flex-direction: column;
  margin-top: 30px;
}
.sd-about-signature span { color: var(--muted); font-size: 12px; }
.sd-about-signature strong {
  color: var(--rose);
  font-family: 'Playfair Display', serif;
  font-size: 27px;
  font-style: italic;
}

/* IMAGE STORY */
.sd-about-visual {
  width: min(1200px, calc(100% - 70px));
  margin: 0 auto 120px;
  display: grid;
  grid-template-columns: 1.15fr .85fr;
  gap: 22px;
  align-items: stretch;
}
.sd-about-visual-main, .sd-about-visual-side { position: relative; min-width: 0; }
.sd-about-visual-main { height: 520px; }
.sd-about-visual-side { display: flex; flex-direction: column; gap: 20px; }
.sd-about-visual-side > .sd-about-image { height: 290px; }
.sd-about-visual-caption {
  position: absolute;
  right: 0; bottom: 0; left: 0;
  padding: 55px 25px 25px;
  background: linear-gradient(transparent, rgba(13,33,72,.9));
}
.sd-about-visual-caption span { color: #ffb5d5; font-size: 9px; font-weight: 800; letter-spacing: 2px; }
.sd-about-visual-caption h3 { margin: 8px 0 0; color: white; font-size: 27px; }
.sd-about-quote {
  flex: 1;
  min-height: 180px;
  padding: 25px 30px;
  background: var(--blush);
  border-left: 4px solid var(--pink);
}
.sd-about-quote > span { color: var(--pink); font-family: Georgia, serif; font-size: 55px; line-height: 1; }
.sd-about-quote p { margin: 0 0 15px; color: var(--navy); font-family: 'Playfair Display', serif; font-size: 21px; font-style: italic; line-height: 1.5; }
.sd-about-quote small { color: var(--rose); font-size: 9px; font-weight: 800; letter-spacing: 1.5px; }

/* VALUES */
.sd-about-values {
  padding: 110px max(35px, calc((100% - 1200px)/2));
  background: var(--blush);
}
.sd-about-values-heading { max-width: 650px; margin-bottom: 48px; }
.sd-about-values-heading h2 {
  margin: 0 0 17px;
  color: var(--navy);
  font-size: clamp(38px, 5vw, 57px);
  line-height: 1.15;
}
.sd-about-values-heading p { font-size: 14px; }
.sd-about-values-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid #efcfde;
  border-left: 1px solid #efcfde;
}
.sd-about-value-card {
  min-height: 255px;
  padding: 30px;
  border-right: 1px solid #efcfde;
  border-bottom: 1px solid #efcfde;
  background: rgba(255,255,255,.62);
  transition: .25s;
}
.sd-about-value-card:hover { background: white; transform: translateY(-3px); }
.sd-about-value-number { color: var(--rose); font-size: 11px; font-weight: 800; letter-spacing: 2px; }
.sd-about-value-line { width: 40px; height: 2px; margin: 25px 0; background: var(--pink); }
.sd-about-value-card h3 { margin: 0 0 13px; color: var(--navy); font-size: 23px; }
.sd-about-value-card p { margin: 0; font-size: 13px; line-height: 1.9; }
.sd-about-value-card:nth-child(2) { border-top: 3px solid var(--pink); }

/* EXPERIENCE */
.sd-about-experience {
  width: min(1200px, calc(100% - 70px));
  margin: auto;
  padding: 120px 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 80px;
}
.sd-about-experience-image { height: 470px; position: relative; }
.sd-about-experience-image::before {
  content: '';
  position: absolute;
  top: -16px; left: -16px;
  width: 65%; height: 65%;
  border: 2px solid var(--pink);
}
.sd-about-experience-image .sd-about-image { position: relative; z-index: 1; }
.sd-about-experience-content h2 {
  margin: 0 0 22px;
  color: var(--navy);
  font-size: clamp(37px, 4.5vw, 54px);
  line-height: 1.15;
}
.sd-about-experience-content > p { margin-bottom: 30px; font-size: 14px; line-height: 2; }

/* CLOSING */
.sd-about-closing {
  padding: 100px 25px;
  background: var(--navy-dark);
  text-align: center;
}
.sd-about-closing > span { color: #ffb5d5; font-size: 10px; font-weight: 800; letter-spacing: 3px; }
.sd-about-closing h2 {
  margin: 24px 0;
  color: white;
  font-size: clamp(43px, 6vw, 70px);
  line-height: 1.15;
}
.sd-about-closing h2 em { color: #ff83bc; }
.sd-about-closing p { margin-bottom: 30px; color: #e8e4ed; font-size: 14px; }
.sd-about-closing-link {
  display: inline-flex;
  align-items: center;
  gap: 15px;
  color: #ffb5d5 !important;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}
.sd-about-closing-link:hover { color: white !important; }

/* TABLET */
@media (max-width: 850px) {
  .sd-about-hero { min-height: 550px; }
  .sd-about-hero-content { width: calc(100% - 55px); }
  .sd-about-intro { grid-template-columns: 1fr; gap: 30px; padding: 85px 0; }
  .sd-about-visual { grid-template-columns: 1fr; }
  .sd-about-visual-main { height: 450px; }
  .sd-about-visual-side { display: grid; grid-template-columns: 1fr 1fr; }
  .sd-about-visual-side > .sd-about-image { height: 260px; }
  .sd-about-quote { min-height: 260px; }
  .sd-about-values-grid { grid-template-columns: 1fr 1fr; }
  .sd-about-experience { gap: 40px; }
}

/* MOBILE */
@media (max-width: 560px) {
  .sd-about-hero { min-height: 570px; align-items: flex-end; }
  .sd-about-hero-image { opacity: .38; }
  .sd-about-hero-overlay { background: linear-gradient(0deg, rgba(13,33,72,.98), rgba(13,33,72,.4)); }
  .sd-about-hero-content { width: calc(100% - 38px); padding: 75px 0 110px; }
  .sd-about-hero h1 { font-size: 43px; letter-spacing: -1px; }
  .sd-about-hero-content > p { font-size: 13px; }
  .sd-about-hero-label { right: 20px; bottom: 18px; }
  .sd-about-hero-label strong { font-size: 25px; }
  .sd-about-intro, .sd-about-visual, .sd-about-experience { width: calc(100% - 38px); }
  .sd-about-intro { padding: 70px 0; }
  .sd-about-intro-content h2, .sd-about-values-heading h2, .sd-about-experience-content h2 { font-size: 39px; }
  .sd-about-visual { margin-bottom: 75px; }
  .sd-about-visual-main { height: 350px; }
  .sd-about-visual-caption h3 { font-size: 21px; }
  .sd-about-visual-side { grid-template-columns: 1fr; }
  .sd-about-visual-side > .sd-about-image { height: 290px; }
  .sd-about-quote { min-height: 210px; }
  .sd-about-values { padding: 75px 19px; }
  .sd-about-values-grid { grid-template-columns: 1fr; }
  .sd-about-value-card { min-height: auto; padding: 25px; }
  .sd-about-experience { grid-template-columns: 1fr; gap: 40px; padding: 75px 0; }
  .sd-about-experience-image { height: 320px; margin-left: 12px; }
  .sd-about-closing { padding: 75px 18px; }
  .sd-about-closing h2 { font-size: 43px; }
}

@media (prefers-reduced-motion: reduce) {
  .sd-about-page *, .sd-about-page *::before, .sd-about-page *::after {
    transition-duration: .01ms !important;
  }
}
`;

export default function AboutUs() {
    return (
        <>
            <style>{css}</style>

            <main className="sd-about-page">
                <section className="sd-about-hero">
                    <div className="sd-about-image sd-about-hero-image">
                        <img src={images.hero} alt="Women's fashion collection" />
                    </div>
                    <div className="sd-about-hero-overlay" />

                    <div className="sd-about-hero-content">
                        <span className="sd-about-eyebrow">THE STORY BEHIND OUR BRAND</span>
                        <h1>
                            More Than Fashion.
                            <br />
                            <em>A Feeling of Confidence.</em>
                        </h1>
                        <p>
                            Welcome to Sneha's Denim — a women's wear destination
                            where personal style meets confidence, comfort and elegance.
                        </p>
                        <a href="#our-story" className="sd-about-button">
                            DISCOVER OUR STORY <span>→</span>
                        </a>
                    </div>

                    <div className="sd-about-hero-label">
                        <span>SNEHA'S</span>
                        <strong>DENIM</strong>
                        <small>EXCLUSIVE WOMENS WEAR</small>
                    </div>
                </section>

                <section className="sd-about-intro" id="our-story">
                    <div className="sd-about-intro-label">
                        <span>01 / OUR STORY</span>
                        <div />
                    </div>

                    <div className="sd-about-intro-content">
                        <span className="sd-about-kicker">A LITTLE ABOUT US</span>
                        <h2>
                            Fashion is personal.
                            <br />
                            <em>So is our story.</em>
                        </h2>
                        <p>
                            Sneha's Denim is an exclusive women's wear destination
                            created around the idea that fashion should feel as good
                            as it looks.
                        </p>
                        <p>
                            We believe clothing is more than something you wear.
                            It is a way to express your personality, celebrate your
                            individuality and feel confident in your own style.
                        </p>
                        <p>
                            From everyday favourites to outfits for special moments,
                            our aim is to make discovering your style an enjoyable
                            and memorable experience.
                        </p>
                        <div className="sd-about-signature">
                            <span>With love,</span>
                            <strong>Sneha's Denim</strong>
                        </div>
                    </div>
                </section>

                <section className="sd-about-visual">
                    <div className="sd-about-visual-main">
                        <div className="sd-about-image">
                            <img src={images.fashion} alt="Women's contemporary fashion" loading="lazy" />
                        </div>
                        <div className="sd-about-visual-caption">
                            <span>YOUR STYLE</span>
                            <h3>Your Story. Your Style. Your Confidence.</h3>
                        </div>
                    </div>

                    <div className="sd-about-visual-side">
                        <div className="sd-about-image">
                            <img src={images.style} alt="Elegant women's clothing" loading="lazy" />
                        </div>
                        <div className="sd-about-quote">
                            <span>“</span>
                            <p>
                                Wear what makes you feel beautiful.
                                Let your confidence do the talking.
                            </p>
                            <small>THE SNEHA'S DENIM PHILOSOPHY</small>
                        </div>
                    </div>
                </section>

                <section className="sd-about-values">
                    <div className="sd-about-values-heading">
                        <span className="sd-about-kicker">WHAT WE BELIEVE IN</span>
                        <h2>
                            The values behind
                            <br />
                            <em>everything we do.</em>
                        </h2>
                        <p>
                            Our approach to fashion is built around the things
                            that matter most to us.
                        </p>
                    </div>

                    <div className="sd-about-values-grid">
                        {values.map((value) => (
                            <article className="sd-about-value-card" key={value.number}>
                                <span className="sd-about-value-number">{value.number}</span>
                                <div className="sd-about-value-line" />
                                <h3>{value.title}</h3>
                                <p>{value.text}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="sd-about-experience">
                    <div className="sd-about-experience-image">
                        <div className="sd-about-image">
                            <img src={images.boutique} alt="Fashion boutique interior" loading="lazy" />
                        </div>
                    </div>

                    <div className="sd-about-experience-content">
                        <span className="sd-about-kicker">THE SNEHA'S DENIM EXPERIENCE</span>
                        <h2>
                            Find something
                            <br />
                            <em>that feels like you.</em>
                        </h2>
                        <p>
                            We want every visit to Sneha's Denim to feel welcoming,
                            inspiring and enjoyable. Whether you are exploring a new
                            look or finding something for a special occasion, we want
                            you to enjoy discovering your style.
                        </p>
                        <a href="/denim#collections" className="sd-about-button">
                            EXPLORE OUR COLLECTIONS <span>→</span>
                        </a>
                    </div>
                </section>

                <section className="sd-about-closing">
                    <span>THANK YOU FOR BEING HERE</span>
                    <h2>
                        Your Style.
                        <br />
                        <em>Your Confidence.</em>
                        <br />
                        Our Pleasure.
                    </h2>
                    <p>
                        Sneha's Denim — celebrating the beauty of being yourself.
                    </p>
                    <a href="/denim" className="sd-about-closing-link">
                        BACK TO HOME <span>→</span>
                    </a>
                </section>
            </main>
        </>
    );
}
