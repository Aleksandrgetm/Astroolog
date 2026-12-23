<script setup lang="ts">
import { imageSrcset } from '../stores/content'
import { expertImage } from '../utils/expertImage'
import { useI18n } from 'vue-i18n'
const { t, locale } = useI18n()

import { ref, watch, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { getService, errorKey } from '../services/api'
import type { Service } from '../types'
import ServiceOptions from '../components/ServiceOptions.vue'
import RequestForm from '../components/RequestForm.vue'
import axios from 'axios'
import { getLocalizedField } from '../i18n/localized'
import { setPageMeta, setBreadcrumbs, setServiceSchema } from '../i18n/seo'
import { serviceSeo } from '../i18n/serviceSeo'
import { useCatalog } from '../stores/catalog'
import { localeFromPath } from '../i18n/urls'
import DirectionLinks from '../components/DirectionLinks.vue'
const catalog=useCatalog()
const route=useRoute(),service=ref<Service|null>(null),error=ref(''),loading=ref(true),notFound=ref(false)
let request=0
async function load(){const id=++request;error.value='';notFound.value=false;service.value=catalog.services.find(s=>s.slug===route.params.slug)||null;loading.value=!service.value;try{const result=await getService(String(route.params.slug));if(id!==request)return;service.value=result}catch(e){if(id!==request)return;service.value=null;notFound.value=axios.isAxiosError(e)&&e.response?.status===404;error.value=errorKey(e)}finally{if(id===request)loading.value=false}}
watch(()=>route.params.slug,load,{immediate:true})
watchEffect(()=>{ if(route.meta.seo !== 'service') return; void route.fullPath; void locale.value; const item=service.value, seo=item&&serviceSeo[localeFromPath(route.path)][item.slug]
 setPageMeta(seo?.title||(item?getLocalizedField(item,'title'):t('seo.serviceTitle')),seo?.description||(item?getLocalizedField(item,'short_description'):t('seo.serviceDescription')),true,notFound.value)
 if(!item) return
 setServiceSchema({name:getLocalizedField(item,'title'),description:getLocalizedField(item,'short_description'),path:'/services/'+item.slug,image:expertImage(item.image),offers:catalog.options.filter(o=>o.service_id===item.id&&!o.is_addon&&o.price!==null).map(o=>({name:getLocalizedField(o,'title'),price:o.price!,code:o.code}))})
 setBreadcrumbs([{name:t('navigation.home'),path:'/'},{name:t('navigation.services'),path:'/services'},{name:getLocalizedField(item,'title'),path:'/services/'+item.slug}])
})
</script>
<template><section class="section container"><nav v-if="service" class="breadcrumbs" :aria-label="t('navigation.breadcrumbs')"><LocaleLink to="/">{{ t('navigation.home') }}</LocaleLink><ArrowIcon direction="right"/><LocaleLink to="/services">{{ t('navigation.services') }}</LocaleLink><ArrowIcon direction="right"/><span aria-current="page">{{ getLocalizedField(service, 'title') }}</span></nav><LocaleLink v-else to="/services" class="back-link"><ArrowIcon direction="left" /> {{ t('service.allSessions') }}</LocaleLink><p v-if="loading" class="state" role="status">{{ t('service.loadingSessionDetails') }}</p><div v-else-if="error" class="state" role="alert"><h1>{{notFound?t('service.sessionNotFound'):t('service.unableToLoadThisSession')}}</h1><p>{{t(error)}}</p><v-btn v-if="!notFound" @click="load">{{ t('requestForm.tryAgain') }}</v-btn><LocaleLink v-else to="/services">{{ t('service.chooseAnotherSession') }}</LocaleLink></div><template v-else-if="service"><div class="service-detail"><div><span class="eyebrow">{{ t('service.yourOwnSpaceForChange') }}</span><h1>{{getLocalizedField(service, 'title')}}</h1><p class="lead">{{getLocalizedField(service, 'short_description')}}</p><span class="duration-chip"><v-icon icon="mdi-clock-outline" size="18"/> {{getLocalizedField(service, 'duration')}}</span><p class="detail-description">{{getLocalizedField(service, 'description')}}</p></div><img :src="expertImage(service.image)" :srcset="imageSrcset(service.image)" sizes="(max-width:600px) 100vw, 50vw" :class="{ 'expert-photo': expertImage(service.image) === '/images/optimized/expert-1672.webp' }" :alt="getLocalizedField({ ...service, alt: '' }, 'alt') || getLocalizedField(service, 'title')" width="1536" height="1024" fetchpriority="high"/></div><ServiceOptions :service-id="service.id" heading-level="h2"/><DirectionLinks v-if="service.slug==='personal-matrix'"/><div id="booking" class="booking-layout"><div><span class="eyebrow">{{ t('service.trustYourFirstStep') }}</span><h2>{{ t('service.letsBegin') }}<br><em>{{ t('service.withYourQuestion') }}</em></h2><p>{{ t('service.sendARequestWellDiscussTheDetails') }}</p></div><RequestForm :key="service.id" booking :service-id="service.id"/></div></template></section></template>

<style scoped>
.breadcrumbs { display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:24px;font-size:14px; }
.breadcrumbs svg {width:18px;height:18px;}
.detail-description { white-space: pre-line; }
</style>
