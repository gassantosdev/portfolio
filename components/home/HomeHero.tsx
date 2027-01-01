import { HeroLink } from "@/components/home/HeroLink";
import { HeroMark } from "@/components/home/HeroMark";
import { WindMesh } from "@/components/ui/WindMesh";
import { heroContent } from "@/lib/content";

export function HomeHero() {
  return (
    // O canvas do 3D sobra além da marca e, em tela média, além da margem: o corte na borda evita a rolagem lateral.
    <div className="relative overflow-x-clip">
      {/* Da borda direita até 65% da largura; em tela pequena, onde o texto passa por cima, metade da opacidade. */}
      <WindMesh className="top-0 right-0 h-full w-[65%] mesh-fade opacity-[0.075] lg:opacity-15" />
      <div className="relative mx-auto flex max-w-[1080px] flex-col items-center px-6 pt-20 pb-28 text-center">
        <h1 className="font-display m-0 text-[clamp(44px,7.4vw,88px)] leading-[1.04] tracking-[-0.045em]">
          {heroContent.name}
        </h1>
        <p className="mt-5 max-w-[760px] text-[clamp(20px,2vw,24px)] leading-normal text-balance text-text-secondary">
          {heroContent.tagline}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-x-7 gap-y-3">
          <HeroLink
            {...heroContent.contactLink}
            className="button-feedback inline-flex min-h-12 items-center rounded-full bg-action px-[26px] font-semibold text-on-action"
          />
          <HeroLink
            {...heroContent.servicesLink}
            className="inline-flex min-h-12 items-center font-semibold text-accent"
            isUnderlined
          />
        </div>
        <div className="mt-16 w-full max-w-[620px]">
          <HeroMark label={heroContent.markLabel} />
          <div className="mt-7 grid grid-cols-2 gap-6">
            {heroContent.halves.map((half) => (
              <div key={half.title}>
                <p className="font-display m-0 text-[22px] leading-[1.35] tracking-[-0.02em]">{half.title}</p>
                <p className="mt-1 text-balance text-text-secondary">{half.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
