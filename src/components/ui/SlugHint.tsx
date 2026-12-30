export function SlugHint({ className }: { className?: string }) {
  return (
    <p className={"text-[0.68rem] leading-5 text-fg-soft " + (className ?? '')}>
      الرابط ده هو الجزء اللي بيكمّل عنوان الصفحة: مكتوب بالإنجليزي بدون مسافات، وهو اللي يظهر في عنوان الصفحة على جوجل. ما تغيّرهوش بعد النشر عشان الروابط القديمة تفضل شغالة.
    </p>
  )
}
