import Logo from "@/components/Logo";
import { MapPhone, TicketPhone } from "@/components/Phones";

/** Two-part layout for the sign-in and sign-up pages: the app next to the form. */
export default function AuthPoster({ title, children }) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <div className="blue-screen relative m-3 hidden overflow-hidden rounded-[2rem] lg:block">
        <p className="wide mx-auto max-w-lg px-8 pt-14 text-center text-4xl font-extrabold leading-tight text-white xl:text-5xl">{title}</p>
        <div className="absolute inset-x-0 top-64 flex items-start justify-center">
          <MapPhone className="z-10 -rotate-3" />
          <TicketPhone className="-ml-16 mt-16 rotate-6" />
        </div>
      </div>
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <Logo />
        <div className="m-auto w-full max-w-sm py-10">{children}</div>
      </div>
    </main>
  );
}
