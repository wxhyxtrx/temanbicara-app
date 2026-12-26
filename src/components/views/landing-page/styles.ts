/** Gaya bersama tombol dan judul di halaman depan (dipakai lewat <Button asChild>). */
const button =
  "h-13 w-full sm:w-auto rounded-xl px-6 has-[>svg]:px-6 gap-2 text-base font-bold font-nunito shadow-none transition duration-150 active:scale-[0.98] motion-reduce:transform-none";

export const primaryButton = `${button} bg-teal-700 text-white shadow-md shadow-teal-700/20 hover:bg-teal-800`;
export const outlineButton = `${button} border-[1.5px] border-slate-300 bg-transparent text-slate-900 hover:border-teal-700 hover:bg-teal-700/5 dark:border-slate-600 dark:text-slate-50 dark:hover:border-teal-400 dark:hover:bg-teal-400/10`;
export const onDarkButton = `${button} bg-white text-teal-900 hover:bg-teal-50`;

export const sectionTitle = "text-[28px] md:text-4xl font-bold leading-tight tracking-tight text-balance";
export const cardTitle = "text-[22px] md:text-[26px] font-bold leading-snug";
