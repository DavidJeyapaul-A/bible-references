import {
  AddToHomeScreenIcon,
  AddressBarInstallIcon,
  BrowserMenuIcon,
  DoneIcon,
  ShareIcon,
} from '../../shared/ui/icons.tsx';
import type { InstallGuides } from './types.ts';

/**
 * The install steps in Tamil.
 *
 * Buttons are named as the phone shows them: most Tamil readers run their phone in English, so
 * the English label comes first and the Tamil one a phone set to Tamil shows follows in brackets.
 */
export const taInstall: InstallGuides = {
  ios: {
    label: 'iPhone',
    steps: [
      { icon: ShareIcon, text: <>Safari கருவிப்பட்டையில் உள்ள பகிர் பொத்தானைத் தொடுங்கள்.</> },
      {
        icon: AddToHomeScreenIcon,
        text: (
          <>
            கீழே உருட்டி <b>Add to Home Screen</b> (முகப்புத் திரையில் சேர்) என்பதைத்
            தேர்ந்தெடுங்கள்.
          </>
        ),
      },
      {
        icon: DoneIcon,
        text: (
          <>
            <b>Add</b> (சேர்) என்பதைத் தொடுங்கள். செயலி உங்கள் முகப்புத் திரையில் மற்றவற்றுடன்
            சேரும்.
          </>
        ),
      },
    ],
    note: (
      <>
        Safari எப்போதும் இதை வழங்கும். iPhone, iPad-இல் உள்ள Chrome, Edge, Firefox ஆகியவையும் அதே
        பட்டியலைப் பயன்படுத்துகின்றன; அவை ஆதரிக்கும் இடங்களில் இதை வழங்கும்.
      </>
    ),
  },
  android: {
    label: 'Android',
    steps: [
      { icon: BrowserMenuIcon, text: <>Chrome கருவிப்பட்டையில் உள்ள பட்டியலைத் திறங்கள்.</> },
      {
        icon: AddToHomeScreenIcon,
        text: (
          <>
            <b>Install app</b> அல்லது <b>Add to Home screen</b> என்பதைத் தேர்ந்தெடுங்கள்.
          </>
        ),
      },
      {
        icon: DoneIcon,
        text: (
          <>
            <b>Install</b> என்பதை உறுதிசெய்யுங்கள்.
          </>
        ),
      },
    ],
  },
  desktop: {
    label: 'கணினி',
    steps: [
      {
        icon: AddressBarInstallIcon,
        text: (
          <>
            Chrome அல்லது Edge-இல், முகவரிப் பட்டையின் முடிவில் உள்ள நிறுவு பொத்தானைச்
            சொடுக்குங்கள்.
          </>
        ),
      },
      {
        icon: DoneIcon,
        text: (
          <>
            <b>Install</b> என்பதைத் தேர்ந்தெடுங்கள். செயலி தனிச் சாளரத்தில் திறக்கும்.
          </>
        ),
      },
    ],
    note: (
      <>
        Mac-இல் Safari, <b>Share → Add to Dock</b> வழியாக நிறுவும். Firefox இணையச் செயலிகளை
        நிறுவுவதில்லை; ஆனால் ஒருமுறை திறந்த பிறகு அங்கும் இந்தத் தளம் இணைய இணைப்பின்றி இயங்கும்.
      </>
    ),
  },
};
