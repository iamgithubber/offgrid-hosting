import { SectionLabel } from "@/components/ui/SectionLabel";
import { soundGenres } from "@/data/sound";

export function Sound() {
  return (
    <section
      id="sound"
      aria-labelledby="sound-title"
      className="relative border-t border-line"
    >
      <div className="shell section-pad">
        <SectionLabel index="02">Spectrum</SectionLabel>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-6">
          <h2 id="sound-title" data-reveal className="display text-section lg:col-span-8">
            <span className="block text-bone">Sound without</span>
            <span className="block text-ash">
              boundaries<span className="text-violet">.</span>
            </span>
          </h2>
          <p
            data-reveal
            data-reveal-delay="0.08"
            className="max-w-sm self-end text-ash lg:col-span-4 lg:col-start-9"
          >
            Five frequencies. One room. We move between them until the room does too.
          </p>
        </div>

        <ul className="mt-16 border-t border-line" data-reveal>
          {soundGenres.map((genre) => (
            <li key={genre.name} className="genre-row border-b border-line">
              <div className="grid grid-cols-[2.5rem_1fr] items-center gap-x-4 py-5 lg:grid-cols-[3.5rem_1fr] lg:gap-x-8 lg:py-7 xl:grid-cols-[4rem_1fr_14rem]">
                <span className="genre-index label self-start pt-2 text-ash lg:self-center lg:pt-0">
                  {genre.index}
                </span>
                <h3 className="genre-name display text-genre">{genre.name}</h3>
                <p className="col-start-2 mt-2 max-w-md text-sm leading-relaxed text-ash lg:col-start-2 lg:mt-2 xl:col-start-3 xl:mt-0 xl:max-w-[14rem] xl:text-right">
                  {genre.description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <p className="label mt-8 text-ash">No shuffle. No algorithm. The room decides.</p>
      </div>
    </section>
  );
}
