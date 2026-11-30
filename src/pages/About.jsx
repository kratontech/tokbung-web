import { Clock, Mail, MapPin, MessageCircle, ExternalLink, Music2 } from 'lucide-react'
import ImageSlot from '../components/ImageSlot'
import { aboutConfig, storeConfig } from '../config/store'
import { normalizePhone } from '../utils/whatsapp'
import { buildMapsEmbedUrl, isEmail, isGoogleMapsEmbedUrl, isHttpUrl } from '../utils/validate'
import { usePageTitle } from '../utils/usePageTitle'

function Unset() {
  return <span className="unset">Belum tersedia</span>
}

function ContactLink({ href, children }) {
  return (
    <a className="contact-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

const socials = [
  { key: 'instagram', label: 'Instagram' },
  { key: 'facebook', label: 'Facebook' },
  { key: 'tiktok', label: 'TikTok' },
]

export default function About() {
  usePageTitle('Tentang')
  const { story, address, mapsUrl, mapsCoords, mapsEmbedUrl, hours, email, social, extraWhatsappNumbers } = aboutConfig
  const waNumber = normalizePhone(storeConfig.whatsappNumber)
  const mapsOk = isHttpUrl(mapsUrl)
  const embedSrc = buildMapsEmbedUrl(mapsCoords) || (isGoogleMapsEmbedUrl(mapsEmbedUrl) ? mapsEmbedUrl : '')
  const emailOk = isEmail(email)

  return (
    <>
      <section className="about-intro">
        <div className="about-intro__inner">
          <div className="about-intro__visual">
            <ImageSlot src="/images/logo.webp" alt="Logo Keysha Florist" className="about-intro__image" />
          </div>
          <div className="about-intro__text">
            <h1>Tentang {storeConfig.name}</h1>
            {story.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="kunjungi">
        <h2 id="kunjungi" className="section__title">Kunjungi toko</h2>
        <div className="visit">
          <div className="visit__place">
            <div className="info-block">
              <h3><MapPin size={20} aria-hidden="true" /> Alamat</h3>
              <p>{address || <Unset />}</p>
              {!embedSrc && mapsOk && (
                <ContactLink href={mapsUrl}>
                  Buka di Google Maps <ExternalLink size={14} aria-hidden="true" />
                </ContactLink>
              )}
            </div>
            {embedSrc ? (
              <figure className="map-card">
                <iframe
                  className="map"
                  title="Lokasi toko di Google Maps"
                  src={embedSrc}
                  loading="lazy"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                {mapsOk && (
                  <figcaption className="map-card__bar">
                    <span><MapPin size={16} aria-hidden="true" /> {storeConfig.name}</span>
                    <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                      Buka peta <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </figcaption>
                )}
              </figure>
            ) : null}
          </div>

          <div className="info-block">
            <h3><Clock size={20} aria-hidden="true" /> Jam operasional</h3>
            <dl className="hours">
              {hours.map((h) => (
                <div key={h.day} className="hours__row">
                  <dt>{h.day}</dt>
                  <dd>{h.time || <Unset />}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="section section--tint" aria-labelledby="hubungi">
        <div className="section__inner">
          <h2 id="hubungi" className="section__title">Hubungi kami</h2>
          <div className="contact-grid">
            <div className="info-block">
              <h3><MessageCircle size={20} aria-hidden="true" /> WhatsApp</h3>
              {waNumber ? (
                <ContactLink href={`https://wa.me/${waNumber}`}>+{waNumber}</ContactLink>
              ) : (
                <Unset />
              )}
              {extraWhatsappNumbers.map(normalizePhone).filter(Boolean).map((n) => (
                <p key={n}><ContactLink href={`https://wa.me/${n}`}>+{n}</ContactLink></p>
              ))}
            </div>
            {emailOk && (
              <div className="info-block">
                <h3><Mail size={20} aria-hidden="true" /> Email</h3>
                <ContactLink href={`mailto:${email}`}>{email}</ContactLink>
              </div>
            )}
            <div className="info-block">
              <h3><Music2 size={20} aria-hidden="true" /> Media sosial</h3>
              <ul className="social">
                {socials.filter(({ key }) => isHttpUrl(social[key])).map(({ key, label }) => (
                  <li key={key}>
                    <ContactLink href={social[key]}>{label}</ContactLink>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
