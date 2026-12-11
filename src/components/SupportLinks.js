import { PhoneIcon } from "@/components/Icons";
import { SHOP_PHONES, phoneHref, whatsappHref } from "@/lib/shop";

export default function SupportLinks({ message }) {
  return (
    <>
      <a href={phoneHref(SHOP_PHONES[0])} className="btn-ghost-dark px-3" aria-label="Call the shop"><PhoneIcon className="h-4 w-4" /> <span className="hidden min-[360px]:inline">Call</span></a>
      <a href={whatsappHref(message)} className="btn-ghost-dark px-3">WhatsApp</a>
    </>
  );
}
