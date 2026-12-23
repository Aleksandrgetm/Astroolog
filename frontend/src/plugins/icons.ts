import { h } from 'vue'
import type { IconProps, IconSet } from 'vuetify'
import { VSvgIcon } from 'vuetify/components/VIcon'
import { mdiAlertCircleOutline, mdiArrowLeft, mdiArrowTopRight, mdiCheckCircleOutline, mdiClockOutline, mdiClose, mdiCompassOutline, mdiEarth, mdiEmailOutline, mdiEyeOutline, mdiHeartOutline, mdiImageOutline, mdiLightbulbOutline, mdiMenu, mdiMessageOutline, mdiOpenInNew, mdiPhoneOutline, mdiSproutOutline, mdiTarget, mdiWhatsapp, mdiWhiteBalanceSunny } from '@mdi/js'
export { aliases } from 'vuetify/iconsets/mdi-svg'

// Only these icons are bundled (as inline SVG). Add new names here before using them.
const paths: Record<string, string> = {
  'mdi-alert-circle-outline': mdiAlertCircleOutline,
  'mdi-arrow-left': mdiArrowLeft,
  'mdi-arrow-top-right': mdiArrowTopRight,
  'mdi-check-circle-outline': mdiCheckCircleOutline,
  'mdi-clock-outline': mdiClockOutline,
  'mdi-close': mdiClose,
  'mdi-compass-outline': mdiCompassOutline,
  'mdi-earth': mdiEarth,
  'mdi-email-outline': mdiEmailOutline,
  'mdi-eye-outline': mdiEyeOutline,
  'mdi-heart-outline': mdiHeartOutline,
  'mdi-image-outline': mdiImageOutline,
  'mdi-lightbulb-outline': mdiLightbulbOutline,
  'mdi-menu': mdiMenu,
  'mdi-message-outline': mdiMessageOutline,
  'mdi-open-in-new': mdiOpenInNew,
  'mdi-phone-outline': mdiPhoneOutline,
  'mdi-sprout-outline': mdiSproutOutline,
  'mdi-target': mdiTarget,
  'mdi-whatsapp': mdiWhatsapp,
  'mdi-white-balance-sunny': mdiWhiteBalanceSunny,
}
export const mdi: IconSet = {
  component: (props: IconProps) => h(VSvgIcon, { ...props, icon: typeof props.icon === 'string' ? paths[props.icon] ?? props.icon : props.icon }),
}
