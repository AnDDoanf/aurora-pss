import React from 'react';
import { LoadingImage } from '../../components/ui/LoadingImage';
import { Button } from '../../components/ui/Button';
import { publicUrl } from '../../utils/publicUrl';

export function NavbarBrand({ lang, onClick, alwaysShowTitle = false }) {
  return (
    <Button variant="unstyled" to={`/${lang}`} onClick={onClick} aria-label="PSS Aurōra"
      className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
      <LoadingImage src={publicUrl('/logo.png')} alt="" width={511} height={511} className="h-7 w-auto shrink-0 object-contain sm:h-8" />
      <span className={`whitespace-nowrap text-sm font-black uppercase leading-none tracking-wide text-slate-100 sm:text-lg sm:tracking-wider ${alwaysShowTitle ? '' : 'hidden min-[360px]:inline'}`}>
        PSS <span className="font-extrabold text-indigo-500">Aurōra</span>
      </span>
    </Button>
  );
}
