import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Locale } from './types'

type Dict = Record<string, string>
const ar: Dict = {
  'app.name':'MAVIX','app.studio':'AI Studio','app.tagline':'Create Beyond Limits.',
  'c.save':'حفظ','c.cancel':'إلغاء','c.delete':'حذف','c.edit':'تعديل','c.create':'إنشاء','c.search':'بحث','c.close':'إغلاق',
  'c.loading':'جارٍ التحميل…','c.none':'لا يوجد','c.back':'رجوع','c.all':'الكل','c.optional':'اختياري','c.language':'اللغة',
  'c.logout':'تسجيل الخروج','c.login':'تسجيل الدخول','c.register':'إنشاء حساب','c.email':'البريد الإلكتروني','c.password':'كلمة المرور',
  'c.name':'الاسم','c.open':'فتح','c.download':'تنزيل','c.copy':'نسخ','c.saved':'تم الحفظ','c.error':'حدث خطأ','c.words':'كلمة',
  'c.free':'مجاني','c.comingSoon':'قريبًا','c.notEnabled':'الدفع غير مفعّل','c.admin':'أدمن','c.user':'مستخدم','c.today':'اليوم',
  'n.home':'الرئيسية','n.tools':'الأدوات','n.templates':'القوالب','n.pricing':'الأسعار','n.help':'المساعدة','n.contact':'تواصل معنا',
  'n.dashboard':'لوحة التحكم','n.writer':'مساحة الكتابة','n.images':'أدوات الصور','n.planner':'تخطيط المحتوى','n.library':'مكتبة المشاريع',
  'n.admin':'الإدارة','n.settings':'الإعدادات','n.openApp':'افتح الاستوديو','n.menu':'القائمة','n.workspace':'مساحة العمل','n.account':'الحساب',
  'h.badge':'استوديو متكامل لصناعة المحتوى','h.t1':'كل أدوات صناعة المحتوى..','h.t2':'في مكان واحد.',
  'h.desc':'حوّل أفكارك إلى محتوى احترافي: كتابة، تصميم، صور، وتخطيط — في واجهة واحدة عربية وإنجليزية.',
  'h.cta1':'ابدأ الآن مجانًا','h.cta2':'استكشف الأدوات','h.note':'بدون بطاقة بنكية. الخطة المجانية مفعّلة بالكامل.',
  'h.prev':'مساحة العمل','h.prevSub':'كل مشاريعك في لوحة واحدة',
  'f.speed':'أداء فائق السرعة','f.speedS':'أدوات تعمل داخل متصفحك','f.secure':'أمان وخصوصية','f.secureS':'بيانات معزولة لكل حساب',
  'f.save':'حفظ تلقائي','f.saveS':'كل تغيير محفوظ','f.help':'دعم داخل التطبيق','f.helpS':'دليل استخدام كامل',
  'f.plans':'خطط مرنة','f.plansS':'ابدأ مجانًا وكبّر لاحقًا',
  's.title':'استوديوهات MAVIX','s.sub':'اختر الأداة التي تحتاجها وابدأ فورًا',
  's.writing':'استوديو الكتابة','s.writingS':'محرر مع إحصاءات وحفظ تلقائي',
  's.templates':'قوالب التصميم','s.templatesS':'قوالب قابلة للتعديل وتصدير PNG',
  's.images':'أدوات الصور','s.imagesS':'ضغط، تحجيم، تحويل، إزالة خلفية',
  's.planner':'تخطيط المحتوى','s.plannerS':'تقويم شهري لمنشوراتك',
  's.library':'مكتبة المشاريع','s.libraryS':'كل أعمالك في مكان واحد',
  's.admin':'لوحة الإدارة','s.adminS':'المستخدمون والاستخدام',
  'how.title':'كيف تعمل؟','how.sub':'ثلاث خطوات من الفكرة إلى النشر',
  'how.1':'أنشئ حسابك','how.1s':'تسجيل سريع بالبريد وكلمة مرور','how.2':'اختر أداتك','how.2s':'اكتب، صمّم، أو حضّر صورك',
  'how.3':'احفظ وصدّر','how.3s':'كل شيء محفوظ في مكتبتك',
  'p.title':'خطط الاشتراك','p.sub':'ابدأ بالخطة المجانية — الدفع غير مفعّل في هذه النسخة',
  'p.free':'مجاني','p.freeN':'كل الأدوات المتاحة الآن','p.starter':'Starter','p.starterN':'للمبتدئين','p.creator':'Creator','p.creatorN':'للمحترفين',
  'p.pro':'Pro','p.proN':'للشركات','p.month':'شهريًا','p.cur':'ج.م','p.start':'ابدأ مجانًا',
  'p.note':'الخطط المدفوعة للمعاينة فقط. لا يوجد نظام دفع ولا فاتورة في هذه النسخة.',
  'q.text':'«كل أدواتي في مكان واحد، والواجهة عربية بالكامل — وفّرت عليّ ساعات كل أسبوع.»','q.author':'مبدع من مجتمع MAVIX','q.role':'صانع محتوى',
  'ft.product':'المنتج','ft.legal':'قانوني','ft.privacy':'سياسة الخصوصية','ft.terms':'شروط الاستخدام','ft.rights':'جميع الحقوق محفوظة',
  'ft.built':'نسخة MVP — تعمل بالكامل على خدمات مجانية',
  'a.loginT':'أهلًا بعودتك','a.loginS':'سجّل الدخول لمتابعة مشاريعك','a.regT':'أنشئ حسابك','a.regS':'ابدأ مجانًا — بدون بطاقة بنكية',
  'a.namePh':'اسمك','a.passPh':'٨ أحرف على الأقل','a.have':'عندك حساب بالفعل؟','a.no':'معندكش حساب؟',
  'a.errEmail':'اكتب بريدًا إلكترونيًا صحيحًا','a.errWeak':'كلمة المرور لازم ٨ أحرف على الأقل','a.errExists':'البريد مسجّل بالفعل',
  'a.errCred':'البريد أو كلمة المرور غير صحيحة','a.errName':'اكتب اسمك','a.firstAdmin':'أول حساب في هذا المتصفح يصبح أدمن تلقائيًا.',
  'a.local':'بياناتك تُحفظ في متصفحك فقط (IndexedDB) ولا تُرسل لأي سيرفر.',
  'd.title':'لوحة التحكم','d.welcome':'أهلًا','d.sub':'نظرة سريعة على مساحة عملك','d.projects':'مشاريع','d.content':'محتوى محفوظ',
  'd.planned':'منشورات مخططة','d.usage':'عمليات مسجّلة','d.quick':'ابدأ من هنا','d.recent':'آخر النشاط',
  'd.empty':'لا يوجد نشاط بعد — ابدأ بأول مشروع.','d.plan':'خطتك','d.planD':'الخطة المجانية: كل الأدوات متاحة بدون أي دفع.',
  'w.title':'مساحة الكتابة','w.sub':'محرر محتوى مع حفظ تلقائي وحفظ في المكتبة','w.titlePh':'عنوان المسودة','w.bodyPh':'اكتب هنا…',
  'w.new':'مسودة جديدة','w.saveLib':'حفظ في المكتبة','w.md':'تصدير Markdown','w.txt':'تصدير نص','w.read':'دقيقة قراءة',
  'w.paras':'فقرات','w.chars':'حروف','w.ai':'التوليد بالذكاء الاصطناعي','w.aiOff':'غير متاح في هذه النسخة',
  'w.aiWhy':'لا يوجد مزوّد ذكاء اصطناعي مجاني بدون بطاقة أو حساب مدفوع، ولن نعرض نتيجة وهمية.',
  'w.aiNeed':'لتفعيله: أضف مفتاح المزوّد خلف بروكسي على السيرفر (لا يوضع في الواجهة) وسجّله في lib/ai.ts.',
  'w.outline':'قوالب هيكل جاهزة','w.outlineHint':'قوالب نصية ثابتة، ليست توليدًا آليًا.','w.project':'المشروع','w.noProject':'بدون مشروع',
  'w.auto':'محفوظ تلقائيًا',
  't.title':'قوالب التصميم','t.sub':'اختر قالبًا، عدّل النص، وصدّر صورة PNG','t.use':'استخدم القالب','t.head':'العنوان','t.sub2':'النص الفرعي',
  't.brand':'اسم العلامة','t.theme':'الألوان','t.export':'تصدير PNG','t.note':'التصدير داخل متصفحك عبر Canvas — بدون سيرفر.','t.back':'كل القوالب',
  'i.title':'أدوات الصور','i.sub':'كل المعالجة داخل متصفحك — الملف لا يُرفع لأي سيرفر','i.drop':'اسحب صورة هنا أو اضغط للاختيار','i.change':'تغيير الصورة',
  'i.compress':'ضغط','i.resize':'تحجيم','i.convert':'تحويل الصيغة','i.bg':'إزالة الخلفية','i.quality':'الجودة','i.width':'العرض','i.height':'الارتفاع',
  'i.ratio':'حفظ النسبة','i.format':'الصيغة','i.run':'نفّذ','i.result':'النتيجة','i.before':'قبل','i.after':'بعد','i.saved':'توفير',
  'i.tol':'حساسية اللون','i.bgNote':'الإزالة هنا بالألوان المتصلة من الحواف (ليست ذكاءً اصطناعيًا). التقسيم الذكي يحتاج نموذجًا محليًا وغير مضمّن.',
  'i.noFile':'اختر صورة أولًا','i.reset':'إعادة','i.unsupported':'الصيغة غير مدعومة في هذا المتصفح','i.done':'تمت المعالجة',
  'pl.title':'تخطيط المحتوى','pl.sub':'تقويم شهري لجدولة منشوراتك','pl.add':'منشور جديد','pl.post':'العنوان','pl.platform':'المنصة','pl.date':'التاريخ',
  'pl.status':'الحالة','pl.notes':'ملاحظات','pl.idea':'فكرة','pl.draft':'مسودة','pl.scheduled':'مجدول','pl.published':'منشور',
  'pl.empty':'لا منشورات في هذا اليوم','pl.upcoming':'القادم','pl.month':'هذا الشهر',
  'l.title':'مكتبة المشاريع','l.sub':'كل مشاريعك ومحتواك المحفوظ','l.projects':'المشاريع','l.content':'المحتوى','l.newProject':'مشروع جديد',
  'l.pname':'اسم المشروع','l.pdesc':'الوصف','l.tags':'الوسوم (بفاصلة)','l.empty':'لا يوجد شيء هنا بعد','l.archive':'أرشفة','l.restore':'استرجاع',
  'l.items':'عناصر','l.confirm':'متأكد من الحذف؟ لا يمكن الرجوع.','l.searchPh':'ابحث في المشاريع والمحتوى','l.updated':'آخر تحديث','l.untitled':'بدون عنوان',
  'ad.title':'لوحة الإدارة','ad.sub':'المستخدمون والاستخدام','ad.users':'المستخدمون','ad.role':'الدور','ad.created':'تاريخ الإنشاء','ad.last':'آخر دخول',
  'ad.makeAdmin':'ترقية لأدمن','ad.makeUser':'تحويل لمستخدم','ad.noAccess':'هذه الصفحة للأدمن فقط.','ad.delUser':'حذف المستخدم وبياناته',
  'ad.delConfirm':'سيتم حذف المستخدم وكل مشاريعه ومحتواه نهائيًا. متابعة؟',
  'st.title':'الإعدادات','st.sub':'حسابك وتفضيلاتك','st.profile':'الملف الشخصي','st.lang':'اللغة والاتجاه','st.data':'البيانات',
  'st.export':'تصدير بياناتي','st.exportNote':'تنزيل ملف JSON بكل مشاريعك ومحتواك.','st.wipe':'حذف كل بياناتي',
  'st.wipeConfirm':'سيتم حذف كل مشاريعك ومحتواك ومنشوراتك نهائيًا. متابعة؟','st.security':'الأمان',
  'st.securityNote':'كلمة المرور مخزّنة PBKDF2-SHA256 بملح فريد لكل حساب.','st.storage':'التخزين',
  'st.storageNote':'البيانات في IndexedDB على هذا المتصفح. مسح بيانات المتصفح يمسحها.',
}
const en: Dict = {
  'app.name':'MAVIX','app.studio':'AI Studio','app.tagline':'Create Beyond Limits.',
  'c.save':'Save','c.cancel':'Cancel','c.delete':'Delete','c.edit':'Edit','c.create':'Create','c.search':'Search','c.close':'Close',
  'c.loading':'Loading…','c.none':'None','c.back':'Back','c.all':'All','c.optional':'optional','c.language':'Language',
  'c.logout':'Log out','c.login':'Log in','c.register':'Sign up','c.email':'Email','c.password':'Password',
  'c.name':'Name','c.open':'Open','c.download':'Download','c.copy':'Copy','c.saved':'Saved','c.error':'Something went wrong','c.words':'words',
  'c.free':'Free','c.comingSoon':'Coming soon','c.notEnabled':'Billing not enabled','c.admin':'Admin','c.user':'User','c.today':'Today',
  'n.home':'Home','n.tools':'Tools','n.templates':'Templates','n.pricing':'Pricing','n.help':'Help','n.contact':'Contact',
  'n.dashboard':'Dashboard','n.writer':'Writing studio','n.images':'Image tools','n.planner':'Content planner','n.library':'Project library',
  'n.admin':'Admin','n.settings':'Settings','n.openApp':'Open studio','n.menu':'Menu','n.workspace':'Workspace','n.account':'Account',
  'h.badge':'All-in-one content studio','h.t1':'Every content tool you need..','h.t2':'in one place.',
  'h.desc':'Turn ideas into polished content: writing, design, images and planning — in one bilingual interface.',
  'h.cta1':'Start free now','h.cta2':'Explore the tools','h.note':'No credit card. The free plan is fully enabled.',
  'h.prev':'Workspace','h.prevSub':'All your projects on one board',
  'f.speed':'Blazing fast','f.speedS':'Tools that run in your browser','f.secure':'Private by design','f.secureS':'Data isolated per account',
  'f.save':'Autosave','f.saveS':'Every change is kept','f.help':'In-app help','f.helpS':'A guide inside the studio',
  'f.plans':'Flexible plans','f.plansS':'Start free, grow later',
  's.title':'MAVIX studios','s.sub':'Pick the tool you need and start right away',
  's.writing':'Writing studio','s.writingS':'Editor with live stats and autosave',
  's.templates':'Design templates','s.templatesS':'Editable templates, PNG export',
  's.images':'Image tools','s.imagesS':'Compress, resize, convert, cut out',
  's.planner':'Content planner','s.plannerS':'Monthly calendar for your posts',
  's.library':'Project library','s.libraryS':'All your work in one place',
  's.admin':'Admin dashboard','s.adminS':'Users and usage',
  'how.title':'How it works','how.sub':'Three steps from idea to publish',
  'how.1':'Create your account','how.1s':'Quick sign-up with email and password','how.2':'Pick a tool','how.2s':'Write, design, or prepare images',
  'how.3':'Save and export','how.3s':'Everything lands in your library',
  'p.title':'Plans','p.sub':'Start on the free plan — billing is not enabled in this build',
  'p.free':'Free','p.freeN':'Every tool available today','p.starter':'Starter','p.starterN':'For beginners','p.creator':'Creator','p.creatorN':'For professionals',
  'p.pro':'Pro','p.proN':'For teams','p.month':'per month','p.cur':'EGP','p.start':'Start free',
  'p.note':'Paid plans are preview only. No payment system and no billing exist in this build.',
  'q.text':'"All my tools in one place, fully in my language — it saves me hours every week."','q.author':'A MAVIX community creator','q.role':'Content creator',
  'ft.product':'Product','ft.legal':'Legal','ft.privacy':'Privacy policy','ft.terms':'Terms of use','ft.rights':'All rights reserved',
  'ft.built':'MVP build — running entirely on free services',
  'a.loginT':'Welcome back','a.loginS':'Sign in to continue your projects','a.regT':'Create your account','a.regS':'Start free — no credit card',
  'a.namePh':'Your name','a.passPh':'At least 8 characters','a.have':'Already have an account?','a.no':"Don't have an account?",
  'a.errEmail':'Enter a valid email address','a.errWeak':'Password must be at least 8 characters','a.errExists':'This email is already registered',
  'a.errCred':'Wrong email or password','a.errName':'Enter your name','a.firstAdmin':'The first account on this browser becomes an admin automatically.',
  'a.local':'Your account data stays in this browser (IndexedDB) and is never sent to a server.',
  'd.title':'Dashboard','d.welcome':'Welcome','d.sub':'A quick look at your workspace','d.projects':'Projects','d.content':'Saved content',
  'd.planned':'Planned posts','d.usage':'Logged actions','d.quick':'Start here','d.recent':'Recent activity',
  'd.empty':'No activity yet — create your first project.','d.plan':'Your plan','d.planD':'Free plan: every tool available, no billing.',
  'w.title':'Writing studio','w.sub':'A content editor with autosave and library saving','w.titlePh':'Draft title','w.bodyPh':'Start writing…',
  'w.new':'New draft','w.saveLib':'Save to library','w.md':'Export Markdown','w.txt':'Export text','w.read':'Min read',
  'w.paras':'Paragraphs','w.chars':'Characters','w.ai':'AI generation','w.aiOff':'Not available in this build',
  'w.aiWhy':'No AI provider is free without a card or a paid account, and we will not show a fake result.',
  'w.aiNeed':'To enable it: add a provider key behind a server proxy (never in the frontend) and register it in lib/ai.ts.',
  'w.outline':'Outline templates','w.outlineHint':'Fixed text templates, not generation.','w.project':'Project','w.noProject':'No project',
  'w.auto':'Autosaved',
  't.title':'Design templates','t.sub':'Pick a template, edit the text, export a PNG','t.use':'Use template','t.head':'Headline','t.sub2':'Subheadline',
  't.brand':'Brand name','t.theme':'Colors','t.export':'Export PNG','t.note':'Export runs in your browser through Canvas — no server.','t.back':'All templates',
  'i.title':'Image tools','i.sub':'Everything runs in your browser — files are never uploaded','i.drop':'Drop an image here or click to choose','i.change':'Change image',
  'i.compress':'Compress','i.resize':'Resize','i.convert':'Convert','i.bg':'Remove background','i.quality':'Quality','i.width':'Width','i.height':'Height',
  'i.ratio':'Keep aspect ratio','i.format':'Format','i.run':'Run','i.result':'Result','i.before':'Before','i.after':'After','i.saved':'Saved',
  'i.tol':'Color tolerance','i.bgNote':'Removal here is edge color flood-fill (not AI). Smart subject segmentation needs a local model and is not included.',
  'i.noFile':'Choose an image first','i.reset':'Reset','i.unsupported':'This format is not supported by your browser','i.done':'Done',
  'pl.title':'Content planner','pl.sub':'A monthly calendar for your posts','pl.add':'New post','pl.post':'Title','pl.platform':'Platform','pl.date':'Date',
  'pl.status':'Status','pl.notes':'Notes','pl.idea':'Idea','pl.draft':'Draft','pl.scheduled':'Scheduled','pl.published':'Published',
  'pl.empty':'No posts on this day','pl.upcoming':'Upcoming','pl.month':'This month',
  'l.title':'Project library','l.sub':'All your projects and saved content','l.projects':'Projects','l.content':'Content','l.newProject':'New project',
  'l.pname':'Project name','l.pdesc':'Description','l.tags':'Tags (comma separated)','l.empty':'Nothing here yet','l.archive':'Archive','l.restore':'Restore',
  'l.items':'items','l.confirm':'Delete for good? This cannot be undone.','l.searchPh':'Search projects and content','l.updated':'Updated','l.untitled':'Untitled',
  'ad.title':'Admin dashboard','ad.sub':'Users and usage','ad.users':'Users','ad.role':'Role','ad.created':'Created','ad.last':'Last login',
  'ad.makeAdmin':'Make admin','ad.makeUser':'Make user','ad.noAccess':'Admins only.','ad.delUser':'Delete user and data',
  'ad.delConfirm':'This deletes the user and all their projects and content. Continue?',
  'st.title':'Settings','st.sub':'Your account and preferences','st.profile':'Profile','st.lang':'Language and direction','st.data':'Data',
  'st.export':'Export my data','st.exportNote':'Download a JSON file with all your projects and content.','st.wipe':'Delete all my data',
  'st.wipeConfirm':'This deletes all your projects, content and planned posts. Continue?','st.security':'Security',
  'st.securityNote':'Passwords are stored as PBKDF2-SHA256 with a unique salt per account.','st.storage':'Storage',
  'st.storageNote':'Data lives in IndexedDB on this browser. Clearing browser data clears it.',
}

const dicts: Record<Locale, Dict> = { ar, en }
const LS_KEY = 'mavix.locale'

interface I18nValue { locale: Locale; dir: 'rtl' | 'ltr'; setLocale: (l: Locale) => void; toggle: () => void; t: (k: string, vars?: Record<string, string | number>) => string }
const I18nCtx = createContext<I18nValue | null>(null)

function initialLocale(): Locale {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(LS_KEY) : null
  return saved === 'en' ? 'en' : 'ar'
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const dir: 'rtl' | 'ltr' = locale === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    localStorage.setItem(LS_KEY, locale)
  }, [locale, dir])

  const setLocale = useCallback((l: Locale) => setLocaleState(l), [])
  const toggle = useCallback(() => setLocaleState((p) => (p === 'ar' ? 'en' : 'ar')), [])
  const t = useCallback(
    (k: string, vars?: Record<string, string | number>) => {
      let out = dicts[locale][k] ?? dicts.ar[k] ?? k
      if (vars) for (const [key, val] of Object.entries(vars)) out = out.replace(`{${key}}`, String(val))
      return out
    },
    [locale],
  )
  const value = useMemo(() => ({ locale, dir, setLocale, toggle, t }), [locale, dir, setLocale, toggle, t])
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nCtx)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
