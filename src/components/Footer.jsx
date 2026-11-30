import { storeConfig } from '../config/store'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="footer">
      <p>
        &copy; {year} {storeConfig.name}
      </p>
    </footer>
  )
}
