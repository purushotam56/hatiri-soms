
interface DesktopSidebarProps {
  logo: string
  title: string
  subtitle: string
}

export default function DesktopSidebar({ logo, title, subtitle }: DesktopSidebarProps) {
  return (
    <div className="hidden lg:flex flex-col items-center justify-center space-y-6 text-left">
      <img src={logo} alt="Alpha Full Fill Logo" className="w-32 h-32" />
      <div className="space-y-3">
        <h2 className="text-2xl font-bold text-amber-900">{title}</h2>
        <p className="text-amber-700">{subtitle}</p>
      </div>
    </div>
  )
}
