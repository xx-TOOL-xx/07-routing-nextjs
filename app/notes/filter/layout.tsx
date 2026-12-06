import css from "./LayoutNotes.module.css";

interface NotesFilterLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
}

/**
 * Two parallel slots: the tag menu (@sidebar) and the notes (children). A
 * click on a tag changes only the notes slot, the menu stays in place.
 */
export default function NotesFilterLayout({
  children,
  sidebar,
}: NotesFilterLayoutProps) {
  return (
    <section className={css.container}>
      <aside className={css.sidebar}>{sidebar}</aside>
      <div className={css.notesWrapper}>{children}</div>
    </section>
  );
}
