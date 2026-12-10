type AdminHeaderProps = {
  onOpen: () => void;
  sidebarOpen: boolean;
};

export default function AdminHeader({ onOpen, sidebarOpen }: AdminHeaderProps) {
  return (
    <header className="flex h-[62px] items-center gap-3 border-b border-[#dbe6da] bg-white px-4 min-[761px]:h-[72px] min-[761px]:px-[27px]">
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open sidebar"
        aria-controls="admin-sidebar"
        aria-expanded={sidebarOpen}
        className="grid h-9 w-9 place-items-center rounded-md text-[#17492b] hover:bg-[#e6f2e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#348044] min-[761px]:hidden"
      >
        <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
      </button>
      <strong className="text-[13px] font-bold min-[761px]:text-[15px]">SwiftRide management</strong>
      <span className="ml-auto grid h-[35px] w-[35px] place-items-center rounded-full bg-[#e6f2e5] text-[12px] font-extrabold text-[#348044]">AD</span>
      <span className="hidden text-[13px] min-[761px]:inline">Administrator</span>
    </header>
  );
}
