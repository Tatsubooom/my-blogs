import { ReactNode } from "react";

type Props = {
  children?: ReactNode;
};

export function PostTitle({ children }: Props) {
  return (
    <h1 className="mt-6 mb-4 text-3xl font-bold leading-tight tracking-tight text-[#0e1117] dark:text-slate-100 sm:text-4xl md:mt-10 lg:text-5xl lg:leading-tight">
      {children}
    </h1>
  );
}
