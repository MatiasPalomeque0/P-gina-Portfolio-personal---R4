import type { Profile } from '../tipos/portfolio'

interface PiePaginaProps {
  profile: Profile
}

export function PiePagina({ profile }: PiePaginaProps) {
  return (
    <footer className="site-footer">
      <div className="container footer-row">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p className="footer-note">
          Hecho con React · Vite · R4
          {profile.githubUrl && <> · <a href={profile.githubUrl} target="_blank" rel="noreferrer">GitHub</a></>}
        </p>
      </div>
    </footer>
  )
}














