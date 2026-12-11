export interface BilingualText {
  ar: string;
  en: string;
}

export type TreeAccent =
  | 'teal'
  | 'sky'
  | 'indigo'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'emerald'
  | 'slate';

export interface TreeRelatedLink {
  targetId: string;
  label: BilingualText;
}

export interface TreeNode {
  id: string;
  level: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  code: string;
  accent: TreeAccent;
  shortTitle?: BilingualText;
  shortTex?: string;
  title: BilingualText;
  subtitle: BilingualText;
  whenToUse: BilingualText;
  formulas: string[];
  ruleSteps?: BilingualText[];
  example?: {
    integralTex: string;
    firstStepTex: string;
    note: BilingualText;
  };
  pitfall?: BilingualText;
  relatedLinks?: TreeRelatedLink[];
  skillIds: string[];
  children?: TreeNode[];
}

export interface LookalikeRow {
  integralTex: string;
  methodLabel: BilingualText;
  setupOrResultTex: string;
  nodeId: string;
  skillId: string;
}

export interface LookalikeGroup {
  id: string;
  title: BilingualText;
  description: BilingualText;
  rows: LookalikeRow[];
}

export interface GuidedOption {
  label: BilingualText;
  hintTex?: string;
  nextStepId?: string;
  resultNodeId?: string;
}

export interface GuidedStep {
  id: string;
  question: BilingualText;
  subtitle?: BilingualText;
  options: GuidedOption[];
}

export type QuizCategory =
  | 'all'
  | 'lookalikes'
  | 'standard_usub'
  | 'ibp'
  | 'trig'
  | 'partial_misc'
  | 'improper_def';

export interface TreeQuizQuestion {
  id: string;
  category: Exclude<QuizCategory, 'all'>;
  integralTex: string;
  prompt: BilingualText;
  choices: { id: 'a' | 'b' | 'c' | 'd'; text: BilingualText }[];
  correctId: 'a' | 'b' | 'c' | 'd';
  hint: BilingualText;
  explanation: BilingualText;
  firstStepTex: string;
  treePath: BilingualText;
  nodeId: string;
  skillId: string;
}

const R = String.raw;

export const INTEGRATION_TREE: TreeNode[] = [
  // 1. DIRECT STANDARD FORMS & ALGEBRAIC SIMPLIFICATION
  {
    id: 'standard',
    level: 1,
    code: '1',
    accent: 'teal',
    shortTitle: { ar: 'صيغ قياسية وجدول', en: 'Direct Table Forms' },
    shortTex: R`\int x^n,\,e^{ax},\,\sin^{-1},\,\sinh^{-1}`,
    title: {
      ar: 'الصيغ القياسية المباشرة والتبسيط الجبري',
      en: 'Direct Standard Forms & Algebraic Simplification',
    },
    subtitle: {
      ar: 'ابدأ هنا دائماً: هل يتبسط التكامل جبرياً أو يطابق جدول القوانين الأساسي مباشرة؟',
      en: 'Always check first: does it simplify algebraically or match a basic table formula directly?',
    },
    whenToUse: {
      ar: 'قبل التفكير في أي تعويض معقد، وزّع البسط على المقام أو فك الأقواس أو حوّل الجذور إلى أسس كسرية أو طابق إحدى صور الجدول المباشرة.',
      en: 'Before attempting heavier techniques, split fractions over a single denominator, expand products, rewrite roots as fractional powers, or match a basic table form.',
    },
    formulas: [
      R`\int x^n\,dx = \frac{x^{n+1}}{n+1} + C \;(n \ne -1), \qquad \int \frac{dx}{x} = \ln|x| + C`,
      R`\int \frac{a+b}{c}\,dx = \int \left(\frac{a}{c} + \frac{b}{c}\right)\,dx`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'usub-direct', label: { ar: 'امتداد: التعويض المباشر $u$', en: 'Extension: Direct $u$-Sub' } },
      { targetId: 'std-inv-trig', label: { ar: 'معكوس مثلثي مباشر', en: 'Direct Inverse Trig' } },
    ],
    children: [
      {
        id: 'std-power',
        level: 1,
        code: '1A',
        accent: 'teal',
        shortTitle: { ar: 'قوى وتفكيك كسر', en: 'Power Rule & Split' },
        shortTex: R`\int x^n\,dx`,
        title: {
          ar: 'قاعدة القوى، فك الأقواس، وتقسيم البسط',
          en: 'Power Rule, Expansion & Term Splitting',
        },
        subtitle: {
          ar: 'كثيرات حدود، جذور محوّلة لأسس، أو بسط مجموع على حد واحد في المقام',
          en: 'Polynomials, fractional/negative powers, or sums divided by a monomial',
        },
        whenToUse: {
          ar: 'عندما يحتوي التكامل على حاصل جمع/طرح حدود $x^n$ أو حاصل ضرب يمكن فكّه مثل $\\sqrt{x}(x^2-3)$ أو $\\frac{(e^x+1)^2}{e^x}$.',
          en: 'When the integrand is a sum/difference of $x^n$ terms or a single-denominator fraction that splits cleanly.',
        },
        formulas: [
          R`\int x^n\,dx = \frac{x^{n+1}}{n+1} + C \quad (n \ne -1)`,
          R`\int \frac{1}{x}\,dx = \ln|x| + C, \qquad \int [af(x)+bg(x)]\,dx = a\int f(x)\,dx + b\int g(x)\,dx`,
        ],
        ruleSteps: [
          {
            ar: 'حوّل الجذور والقوى في المقام إلى أسس سالبة أو كسرية ($\\frac{1}{\\sqrt{x}} = x^{-1/2}$).',
            en: 'Convert radicals and denominator powers into fractional/negative exponents ($1/\\sqrt{x} = x^{-1/2}$).',
          },
          {
            ar: 'إذا كان المقام حداً واحداً أو قوساً مرفوعاً لتربيع/تكعيب صغير، فكّ ووزّع قبل التكامل.',
            en: 'If the denominator is a single term or a small square/cube appears, expand and split term-by-term first.',
          },
        ],
        example: {
          integralTex: R`\int \frac{x^3 - 2\sqrt{x} + 5}{x^2}\,dx`,
          firstStepTex: R`= \int \left(x - 2x^{-3/2} + 5x^{-2}\right)\,dx = \frac{x^2}{2} + 4x^{-1/2} - \frac{5}{x} + C`,
          note: {
            ar: 'تفكيك البسط على $x^2$ يحل المسألة فوراً دون كسور جزئية أو تعويض.',
            en: 'Splitting numerator terms over $x^2$ solves it immediately without partial fractions.',
          },
        },
        pitfall: {
          ar: 'لا توزّع البسط على مقام مجموع (مثل $\\frac{1}{x+1}$)، ولا تطبّق قاعدة القوى على $\\int x^{-1}\\,dx$ بل ناتجه $\\ln|x|$.',
          en: 'Never split across sums in a denominator, and never use the power rule on $x^{-1}$ (its integral is $\\ln|x|$).',
        },
        relatedLinks: [
          { targetId: 'usub-log', label: { ar: 'صورة $u\'/u$', en: 'Log Form $u\'/u$' } },
          { targetId: 'pf-longdiv', label: { ar: 'إذا كان المقام مجموعاً و$\\deg P \\ge \\deg Q$', en: 'If denominator sums & $\\deg P \\ge \\deg Q$' } },
        ],
        skillIds: ['4.1.1'],
      },
      {
        id: 'std-exp-trig-hyp',
        level: 1,
        code: '1B',
        accent: 'teal',
        shortTitle: { ar: 'أسية ومثلثية وزائدية', en: 'Exp / Trig / Hyp' },
        shortTex: R`e^{ax},\;b^u,\;\sec^2,\;\sinh`,
        title: {
          ar: 'الدوال الأسية والمثلثية والزائدية المباشرة',
          en: 'Direct Exponential, Trig & Hyperbolic Table Forms',
        },
        subtitle: {
          ar: '$e^{ax}$، $b^u$، $\\sin$، $\\cos$، $\\sec^2$، $\\csc^2$، $\\sec\\tan$، $\\sinh$، $\\cosh$، $\\operatorname{sech}^2$',
          en: '$e^{ax}$, $b^u$, $\\sin$, $\\cos$, $\\sec^2$, $\\csc^2$, $\\sec\\tan$, $\\sinh$, $\\cosh$, $\\operatorname{sech}^2$',
        },
        whenToUse: {
          ar: 'عندما يكون البُعد الداخلي خطياً $ax+b$ (نضرب في $\\frac{1}{a}$) أو تأتي الدالة مباشرة من جدول المشتقات العكسي.',
          en: 'When the integrand matches a standard exponential, trig, or hyperbolic table rule (divide by $a$ if the argument is linear $ax+b$).',
        },
        formulas: [
          R`\int e^{u}\,du = e^u + C, \qquad \int b^{u}\,du = \frac{b^u}{\ln b} + C \quad (b>0, b\ne 1)`,
          R`\int \sec^2 u\,du = \tan u + C, \qquad \int \csc^2 u\,du = -\cot u + C, \qquad \int \sec u\tan u\,du = \sec u + C`,
          R`\int \tan u\,du = \ln|\sec u| + C, \qquad \int \sec u\,du = \ln|\sec u + \tan u| + C`,
          R`\int \sinh u\,du = \cosh u + C, \qquad \int \cosh u\,du = \sinh u + C, \qquad \int \operatorname{sech}^2 u\,du = \tanh u + C`,
        ],
        example: {
          integralTex: R`\int \left(3^{2x} - \csc^2(5x) + \cosh(4x)\right)\,dx`,
          firstStepTex: R`= \frac{3^{2x}}{2\ln 3} + \frac{1}{5}\cot(5x) + \frac{1}{4}\sinh(4x) + C`,
          note: {
            ar: 'لاحظ القسمة على معامل $x$ الخطي، ولا تنسَ القسمة على $\\ln 3$ في الأساس العام $3^{2x}$.',
            en: 'Divide by each linear coefficient, and remember $\\ln 3$ for general exponential base $3^{2x}$.',
          },
        },
        pitfall: {
          ar: 'الخلط بين $\\int a^u\\,du = \\frac{a^u}{\\ln a}$ وبين قاعدة القوى $x^n$ أو نسيان إشارة السالب في $\\int \\csc^2 u\\,du = -\\cot u$.',
          en: 'Confusing $a^u$ with $x^n$, or forgetting $\\ln a$ in the denominator or the minus sign on $-\\cot u$.',
        },
        relatedLinks: [
          { targetId: 'usub-direct', label: { ar: 'امتداد: زاوية غير خطية $g(x)$', en: 'Extension: Nonlinear $g(x)$' } },
          { targetId: 'trig-sincos-odd', label: { ar: 'قوى $\\sin,\\cos,\\tan,\\sec$', en: 'Powers of Trig' } },
        ],
        skillIds: ['4.1.2', '6.3.1', '6.5.3', '6.8.2'],
      },
      {
        id: 'std-inv-trig',
        level: 1,
        code: '1C-i',
        accent: 'teal',
        shortTitle: { ar: 'مثلثية عكسية', en: 'Inverse Trig' },
        shortTex: R`\sin^{-1},\;\tan^{-1},\;\sec^{-1}`,
        title: {
          ar: 'صيغ الدوال المثلثية العكسية المباشرة ($\\sin^{-1}, \\tan^{-1}, \\sec^{-1}$)',
          en: 'Direct Inverse Trigonometric Forms',
        },
        subtitle: {
          ar: '$\\sqrt{a^2 - u^2}$ بدون $u$ بالخارج، أو $a^2 + u^2$ بدون جذر، أو $u\\sqrt{u^2 - a^2}$',
          en: '$\\sqrt{a^2 - u^2}$ alone, $a^2 + u^2$ without root, or $u\\sqrt{u^2 - a^2}$',
        },
        whenToUse: {
          ar: 'عندما يكون البسط $du$ (أو ثابتاً مع $u = kx$) ويطابق المقام تماماً إحدى الصيغ المثلثية العكسية الثلاث.',
          en: 'When the numerator matches $du$ and the denominator has $a^2 - u^2$ inside a root, $a^2 + u^2$ without a root, or $u\\sqrt{u^2 - a^2}$.',
        },
        formulas: [
          R`\int \frac{du}{\sqrt{a^2 - u^2}} = \sin^{-1}\left(\frac{u}{a}\right) + C`,
          R`\int \frac{du}{a^2 + u^2} = \frac{1}{a}\tan^{-1}\left(\frac{u}{a}\right) + C`,
          R`\int \frac{du}{u\sqrt{u^2 - a^2}} = \frac{1}{a}\sec^{-1}\left(\frac{|u|}{a}\right) + C`,
        ],
        pitfall: {
          ar: 'انتبه لوجود $\\frac{1}{a}$ أمام $\\tan^{-1}$ و$\\sec^{-1}$ وعدم وجودها أمام $\\sin^{-1}$! وتأكد أن علامة الجذر تناسب $\\sin^{-1}$ لا $\\cosh^{-1}$.',
          en: '$\\tan^{-1}$ and $\\sec^{-1}$ carry a $\\frac{1}{a}$ factor outside, whereas $\\sin^{-1}$ does NOT.',
        },
        relatedLinks: [
          { targetId: 'std-inv-hyp', label: { ar: 'قارن مع الدوال الزائدية العكسية', en: 'Compare: Inverse Hyperbolic' } },
          { targetId: 'trigsub-sin', label: { ar: 'إذا كان الجذر في البسط أو مع $x^2$', en: 'If radical is in numerator or has extra $x^2$' } },
        ],
        skillIds: [],
        children: [
          {
            id: 'inv-sin',
            level: 1,
            code: '1C-ia',
            accent: 'teal',
            shortTitle: { ar: 'معكوس الجيب', en: 'Inverse Sin' },
            shortTex: R`\frac{du}{\sqrt{a^2 - u^2}}`,
            title: { ar: 'صيغة $\\sin^{-1}(u/a)$', en: 'Direct $\\sin^{-1}(u/a)$ Form' },
            subtitle: { ar: 'ثابت $a^2$ ناقص متغير $u^2$ تحت الجذر', en: 'Constant $a^2$ minus variable $u^2$ inside radical' },
            whenToUse: {
              ar: 'عند ظهور $\\sqrt{a^2 - u^2}$ في المقام ومطابقة البسط لـ $du$ دون وجود عامل خارجي لـ $x$.',
              en: 'Denominator has $\\sqrt{a^2 - u^2}$ and numerator matches $du$ (no $\\frac{1}{a}$ prefix outside!).',
            },
            formulas: [R`\int \frac{du}{\sqrt{a^2 - u^2}} = \sin^{-1}\left(\frac{u}{a}\right) + C`],
            relatedLinks: [
              { targetId: 'inv-cosh', label: { ar: 'قارن الإشارة: $\\sqrt{u^2-a^2} \\to \\cosh^{-1}$', en: 'Compare sign: $\\cosh^{-1}$' } },
              { targetId: 'trigsub-sin', label: { ar: 'إذا فُقد $u\'$ $\\to u=a\\sin\\theta$', en: 'Missing $u\'$ $\\to u=a\\sin\\theta$' } },
            ],
            skillIds: ['6.7.2'],
          },
          {
            id: 'inv-tan',
            level: 1,
            code: '1C-ib',
            accent: 'teal',
            shortTitle: { ar: 'معكوس الظل', en: 'Inverse Tan' },
            shortTex: R`\frac{du}{a^2 + u^2}`,
            title: { ar: 'صيغة $\\frac{1}{a}\\tan^{-1}(u/a)$', en: 'Direct $\\tan^{-1}(u/a)$ Form' },
            subtitle: { ar: 'جمع مربعين $a^2 + u^2$ في المقام بدون جذر', en: 'Sum of squares $a^2 + u^2$ in denominator (no root)' },
            whenToUse: {
              ar: 'عند ظهور $a^2 + u^2$ دون جذر في المقام، أو صور مقنّعة مثل $\\frac{1}{e^x+e^{-x}}$ بعد الضرب في $\\frac{e^x}{e^x}$.',
              en: 'Sum of squares $a^2+u^2$ without radical, or $e^x+e^{-x}$ after multiplying by $e^x/e^x$.',
            },
            formulas: [R`\int \frac{du}{a^2 + u^2} = \frac{1}{a}\tan^{-1}\left(\frac{u}{a}\right) + C`],
            relatedLinks: [
              { targetId: 'inv-tanh', label: { ar: 'قارن: $\\frac{1}{a^2-u^2} \\to \\tanh^{-1}$', en: 'Compare: $a^2-u^2 \\to \\tanh^{-1}$' } },
              { targetId: 'usub-quad-split', label: { ar: 'مع حد خطي: إكمال المربع', en: 'Linear term: Complete Square' } },
            ],
            skillIds: ['6.7.3'],
          },
          {
            id: 'inv-sec',
            level: 1,
            code: '1C-ic',
            accent: 'teal',
            shortTitle: { ar: 'معكوس القاطع', en: 'Inverse Sec' },
            shortTex: R`\frac{du}{u\sqrt{u^2 - a^2}}`,
            title: { ar: 'صيغة $\\frac{1}{a}\\sec^{-1}(|u|/a)$', en: 'Direct $\\sec^{-1}(|u|/a)$ Form' },
            subtitle: { ar: 'وجود $u$ خارج الجذر مع $\\sqrt{u^2 - a^2}$', en: 'Outer $u$ present before $\\sqrt{u^2 - a^2}$' },
            whenToUse: {
              ar: 'عند وجود $u$ خارج الجذر $\\sqrt{u^2-a^2}$ (مثل $\\frac{dx}{x\\sqrt{x^6-9}}$ بوضع $u=x^3$).',
              en: 'Outer variable factor matches $u$ right outside $\\sqrt{u^2-a^2}$ (distinct from $\\cosh^{-1}$).',
            },
            formulas: [R`\int \frac{du}{u\sqrt{u^2 - a^2}} = \frac{1}{a}\sec^{-1}\left(\frac{|u|}{a}\right) + C`],
            relatedLinks: [
              { targetId: 'inv-cosh', label: { ar: 'بلا $u$ بالخارج $\\to \\cosh^{-1}$', en: 'No outer $u \\to \\cosh^{-1}$' } },
              { targetId: 'inv-sech', label: { ar: 'عكس الترتيب: $u\\sqrt{a^2-u^2} \\to \\operatorname{sech}^{-1}$', en: 'Reversed signs: $\\operatorname{sech}^{-1}$' } },
            ],
            skillIds: ['6.7.4'],
          },
        ],
      },
      {
        id: 'std-inv-hyp',
        level: 1,
        code: '1C-ii',
        accent: 'teal',
        shortTitle: { ar: 'زائدية عكسية', en: 'Inverse Hyperbolic' },
        shortTex: R`\sinh^{-1},\;\cosh^{-1},\;\tanh^{-1}`,
        title: {
          ar: 'صيغ الدوال الزائدية العكسية المباشرة ($\\sinh^{-1}$, $\\cosh^{-1}$, $\\tanh^{-1}$, $\\operatorname{sech}^{-1}$)',
          en: 'Direct Inverse Hyperbolic Forms',
        },
        subtitle: {
          ar: '$\\sqrt{u^2 + a^2}$, $\\sqrt{u^2 - a^2}$ بدون $u$ خارج الجذر، $a^2 - u^2$ بدون جذر، و$u\\sqrt{a^2 - u^2}$',
          en: '$\\sqrt{u^2+a^2}$, $\\sqrt{u^2-a^2}$ (no outer $u$), $a^2-u^2$ (no root), and $u\\sqrt{a^2-u^2}$',
        },
        whenToUse: {
          ar: 'قارن دائماً موقع $u^2$ و$a^2$ ووجود $u$ خارج الجذر: إذا كانت العلامة $+$ تحت الجذر فهي $\\sinh^{-1}$، وإذا كان $u^2 - a^2$ بدون $u$ بالخارج فهي $\\cosh^{-1}$.',
          en: 'Always inspect the order of $u^2$ vs $a^2$ and whether an outer $u$ sits in front of the radical.',
        },
        formulas: [
          R`\int \frac{du}{\sqrt{u^2 + a^2}} = \sinh^{-1}\left(\frac{u}{a}\right) + C = \ln\left(u + \sqrt{u^2 + a^2}\right) + C`,
          R`\int \frac{du}{\sqrt{u^2 - a^2}} = \cosh^{-1}\left(\frac{u}{a}\right) + C \quad (u > a)`,
          R`\int \frac{du}{a^2 - u^2} = \frac{1}{a}\tanh^{-1}\left(\frac{u}{a}\right) + C \quad (|u| < a)`,
          R`\int \frac{du}{u\sqrt{a^2 - u^2}} = -\frac{1}{a}\operatorname{sech}^{-1}\left(\frac{u}{a}\right) + C \quad (0 < u < a)`,
        ],
        pitfall: {
          ar: 'أشهر فخ في الاختبارات: $\\frac{du}{\\sqrt{u^2-a^2}}$ ناتجه $\\cosh^{-1}$، أما $\\frac{du}{u\\sqrt{u^2-a^2}}$ (بوجود $u$ خارج الجذر) فناتجه $\\frac{1}{a}\\sec^{-1}$!',
          en: 'Classic trap: $\\frac{du}{\\sqrt{u^2-a^2}}$ gives $\\cosh^{-1}$, whereas $\\frac{du}{u\\sqrt{u^2-a^2}}$ (with outer $u$) gives $\\frac{1}{a}\\sec^{-1}$!',
        },
        relatedLinks: [
          { targetId: 'std-inv-trig', label: { ar: 'قارن مع $\\sin^{-1}, \\tan^{-1}, \\sec^{-1}$', en: 'Compare: Inverse Trig' } },
          { targetId: 'pf-distinct-lin', label: { ar: 'بديل لـ $\\frac{1}{a^2-u^2}$: كسور جزئية $\\ln$', en: 'Alt for $\\frac{1}{a^2-u^2}$: Partial Fractions' } },
          { targetId: 'trigsub-sec', label: { ar: 'إذا فُقد $u\'$ في البسط $\\to$ تعويض مثلثي', en: 'If $u\'$ missing $\\to$ Trig Sub' } },
        ],
        skillIds: [],
        children: [
          {
            id: 'inv-sinh',
            level: 1,
            code: '1C-iia',
            accent: 'teal',
            shortTitle: { ar: 'زائدي عكسي sinh⁻¹', en: 'Inverse Sinh' },
            shortTex: R`\frac{du}{\sqrt{u^2 + a^2}}`,
            title: { ar: 'صيغة $\\sinh^{-1}(u/a)$', en: 'Direct $\\sinh^{-1}(u/a)$ Form' },
            subtitle: { ar: 'مجموع مربعين داخل الجذر في المقام $\\sqrt{u^2 + a^2}$', en: 'Sum of squares inside radical in denominator' },
            whenToUse: {
              ar: 'عند ظهور $\\sqrt{u^2+a^2}$ في المقام مع $du$ في البسط.',
              en: 'Use when $\\sqrt{u^2+a^2}$ sits in the denominator under $du$.',
            },
            formulas: [R`\int \frac{du}{\sqrt{u^2 + a^2}} = \sinh^{-1}\left(\frac{u}{a}\right) + C`],
            relatedLinks: [{ targetId: 'trigsub-tan', label: { ar: 'البديل عند غياب $u\'$: $u=a\\tan\\theta$', en: 'Trig Sub Alt: $u=a\\tan\\theta$' } }],
            skillIds: ['6.8.4'],
          },
          {
            id: 'inv-cosh',
            level: 1,
            code: '1C-iib',
            accent: 'teal',
            shortTitle: { ar: 'زائدي عكسي cosh⁻¹', en: 'Inverse Cosh' },
            shortTex: R`\frac{du}{\sqrt{u^2 - a^2}}`,
            title: { ar: 'صيغة $\\cosh^{-1}(u/a)$', en: 'Direct $\\cosh^{-1}(u/a)$ Form' },
            subtitle: { ar: '$\\sqrt{u^2 - a^2}$ بدون $u$ خارج الجذر', en: '$\\sqrt{u^2 - a^2}$ with NO outer $u$' },
            whenToUse: {
              ar: 'عندما يكون $u^2$ قبل $a^2$ تحت الجذر ومشتقة $u$ في البسط بدون أي $u$ خارج الجذر.',
              en: 'When $u^2 - a^2$ is under the radical in denominator with NO $u$ outside.',
            },
            formulas: [R`\int \frac{du}{\sqrt{u^2 - a^2}} = \cosh^{-1}\left(\frac{u}{a}\right) + C \quad (u > a)`],
            relatedLinks: [{ targetId: 'inv-sec', label: { ar: 'مع وجود $u$ بالخارج $\\to \\sec^{-1}$', en: 'With outer $u \\to \\sec^{-1}$' } }],
            skillIds: ['6.8.5'],
          },
          {
            id: 'inv-tanh',
            level: 1,
            code: '1C-iic',
            accent: 'teal',
            shortTitle: { ar: 'زائدي عكسي tanh⁻¹', en: 'Inverse Tanh' },
            shortTex: R`\frac{du}{a^2 - u^2}`,
            title: { ar: 'صيغة $\\frac{1}{a}\\tanh^{-1}(u/a)$', en: 'Direct $\\tanh^{-1}(u/a)$ Form' },
            subtitle: { ar: 'طرح مربعين $a^2 - u^2$ في المقام بدون جذر', en: 'Difference of squares $a^2 - u^2$ without radical' },
            whenToUse: {
              ar: 'للمقام $a^2 - u^2$ دون جذر (أسرع من الكسور الجزئية لأسئلة الاختيار من متعدد).',
              en: 'Denominator $a^2 - u^2$ with no radical (faster alternative to Partial Fractions).',
            },
            formulas: [R`\int \frac{du}{a^2 - u^2} = \frac{1}{a}\tanh^{-1}\left(\frac{u}{a}\right) + C \quad (|u|<a)`],
            relatedLinks: [{ targetId: 'pf-distinct-lin', label: { ar: 'صورة $\\ln$ المكافئة بالكسور الجزئية', en: 'Equivalent $\\ln$ via Partial Fractions' } }],
            skillIds: ['6.8.7'],
          },
          {
            id: 'inv-sech',
            level: 1,
            code: '1C-iid',
            accent: 'teal',
            shortTitle: { ar: 'زائدي عكسي sech⁻¹', en: 'Inverse Sech' },
            shortTex: R`\frac{du}{u\sqrt{a^2 - u^2}}`,
            title: { ar: 'صيغة $-\\frac{1}{a}\\operatorname{sech}^{-1}(u/a)$', en: 'Direct $\\operatorname{sech}^{-1}(u/a)$ Form' },
            subtitle: { ar: 'وجود $u$ خارج الجذر مع $\\sqrt{a^2 - u^2}$', en: 'Outer $u$ in front of $\\sqrt{a^2 - u^2}$' },
            whenToUse: {
              ar: 'عند ظهور $u\\sqrt{a^2-u^2}$ في المقام (مثل $\\frac{dx}{x\\sqrt{9-x^4}}$ بوضع $u=x^2$).',
              en: 'Denominator has $u\\sqrt{a^2-u^2}$ (watch the negative sign outside!).',
            },
            formulas: [R`\int \frac{du}{u\sqrt{a^2 - u^2}} = -\frac{1}{a}\operatorname{sech}^{-1}\left(\frac{u}{a}\right) + C \quad (0<u<a)`],
            relatedLinks: [{ targetId: 'inv-sec', label: { ar: 'قارن: $u\\sqrt{u^2-a^2} \\to \\sec^{-1}$', en: 'Compare: $u\\sqrt{u^2-a^2} \\to \\sec^{-1}$' } }],
            skillIds: ['6.8.6'],
          },
        ],
      },
    ],
  },

  // 2. u-SUBSTITUTION & STRUCTURAL EXTENSIONS
  {
    id: 'usub',
    level: 2,
    code: '2',
    accent: 'sky',
    shortTitle: { ar: 'التعويض u وامتداداته', en: 'u-Substitution' },
    shortTex: R`u=g(x),\; du=g'(x)\,dx`,
    title: {
      ar: 'التعويض ($u$-Substitution) وامتداداته الهيكلية',
      en: 'u-Substitution & Its Structural Extensions',
    },
    subtitle: {
      ar: 'هل توجد دالة داخلية $u=g(x)$ ومشتقتها $g\'(x)$ ظاهرة أو يمكن توليدها بـ $dx$ أو إكمال المربع؟',
      en: 'Is an inner function $u=g(x)$ present with $g\'(x)$ visible, convertible via back-sub, or needing a split/complete-the-square?',
    },
    whenToUse: {
      ar: 'ثاني فحص في الشجرة: إذا لم ينطبق الجدول المباشر، ابحث عن دالة داخلية $u$ تقلّل التكامل إلى صيغة قياسية أو لوغاريتمية أو معكوسة.',
      en: 'Second gate in the tree: whenever a composite structure has $g\'(x)$ outside (up to a constant) or reduces by algebraic manipulation.',
    },
    formulas: [
      R`\int f(g(x))\,g'(x)\,dx = \int f(u)\,du \qquad \bigl(u = g(x),\; du = g'(x)\,dx\bigr)`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'standard', label: { ar: 'الرجوع للصيغ القياسية', en: 'Back to Standard Forms' } },
      { targetId: 'ibp', label: { ar: 'إذا لم توجد $g\'(x)$ واضحة بل جداء دالتين مختلفتين $\\to$ أجزاء', en: 'No matching $g\'(x)$ $\\to$ Try IBP' } },
    ],
    children: [
      {
        id: 'usub-direct',
        level: 2,
        code: '2A',
        accent: 'sky',
        shortTitle: { ar: 'تعويض مباشر', en: 'Direct u-Sub' },
        shortTex: R`\int f(g(x))g'(x)\,dx`,
        title: {
          ar: 'التعويض المباشر ($u\'$ مضروباً في التكامل)',
          en: 'Direct u-Substitution (Derivative Factor Present)',
        },
        subtitle: {
          ar: 'يشمل تعويض $u = \\ln(g(x))$ و$u = \\sin^{-1}x$ و$u = \\cosh^{-1}x$ و$u = \\tanh x$',
          en: 'Includes $u = \\ln g(x)$, $\\sin^{-1}x$, $\\cosh^{-1}x$, and $\\tanh x$',
        },
        whenToUse: {
          ar: 'تجد داخل قوس أو جذر أو أس أو دالة مثلثية مقداراً $g(x)$ وتجد مشتقته $g\'(x)$ (مثل $\\frac{1}{x}$ مع $\\ln x$ أو $\\frac{1}{\\sqrt{1-x^2}}$ مع $\\sin^{-1}x$).',
          en: 'Inner expression $g(x)$ sits inside a power/root/trig/exponential function while $g\'(x)$ multiplies $dx$.',
        },
        formulas: [
          R`u = \ln(g(x)) \implies du = \frac{g'(x)}{g(x)}\,dx`,
          R`u = \sin^{-1} x \implies du = \frac{dx}{\sqrt{1-x^2}}, \qquad u = \cosh^{-1} x \implies du = \frac{dx}{\sqrt{x^2-1}}`,
        ],
        example: {
          integralTex: R`\int \frac{\sin^{-1} x + x}{\sqrt{1 - x^2}}\,dx`,
          firstStepTex: R`= \int \frac{\sin^{-1} x}{\sqrt{1-x^2}}\,dx + \int \frac{x}{\sqrt{1-x^2}}\,dx = \frac{(\sin^{-1} x)^2}{2} - \sqrt{1-x^2} + C`,
          note: {
            ar: 'نفّذ فصل البسط أولاً: الحد الأول بتعويض $w = \\sin^{-1}x$ والثاني بتعويض $u = 1 - x^2$.',
            en: 'Split numerator first: left term uses $w = \\sin^{-1}x$, right term uses $u = 1 - x^2$.',
          },
        },
        relatedLinks: [
          { targetId: 'usub-back', label: { ar: 'إذا بقيت قوة $x$ زائدة', en: 'If extra $x$ powers remain' } },
          { targetId: 'ibp-prep', label: { ar: 'تعويض يفتح باب التكامل بالأجزاء', en: 'Sub leading to IBP' } },
        ],
        skillIds: ['4.2.1', '6.4.2', '6.7.8', '6.8.3', '6.8.8'],
      },
      {
        id: 'usub-log',
        level: 2,
        code: '2B',
        accent: 'sky',
        shortTitle: { ar: 'كسر لوغاريتمي u\'/u', en: 'Log Quotient u\'/u' },
        shortTex: R`\int \frac{u'}{u}\,dx = \ln|u|`,
        title: {
          ar: 'كسر لوغاريتمي: البسط مشتقة المقام ($\\int \\frac{u\'}{u}\\,dx = \\ln|u|+C$)',
          en: 'Logarithmic Quotient ($\\int u\'/u \\,dx = \\ln|u|+C$)',
        },
        subtitle: {
          ar: 'مشتقة المقام الكامل موجودة في البسط (أحياناً بعد إخراج عامل مشترك مثل $x\\ln x - x$)',
          en: 'Numerator is derivative of entire denominator (sometimes after factoring like $x(\\ln x - 1)$)',
        },
        whenToUse: {
          ar: 'دائماً اختبر هل مشتقة المقام تساوي البسط (أو مضاعفاً ثابتاً له) قبل التفكير بالكسور الجزئية.',
          en: 'Before using partial fractions on a rational function, check if numerator equals $k \\cdot \\text{denominator}\'$.',
        },
        formulas: [
          R`\int \frac{u'(x)}{u(x)}\,dx = \ln|u(x)| + C`,
        ],
        example: {
          integralTex: R`\int \frac{dx}{x\ln x - x} = \int \frac{1/x}{\ln x - 1}\,dx`,
          firstStepTex: R`u = \ln x - 1 \implies du = \frac{dx}{x} \implies \ln|\ln x - 1| + C`,
          note: {
            ar: 'إخراج $x$ عاملاً مشتركاً ثم رفع $\\frac{1}{x}$ للبسط يكشف صورة $\\frac{u\'}{u}$ فوراً.',
            en: 'Factoring $x$ and moving $1/x$ to the numerator reveals $u\'/u$ immediately.',
          },
        },
        relatedLinks: [
          { targetId: 'usub-quad-split', label: { ar: 'بسط خطي على تربيعية غير قابلة للتحليل', en: 'Linear over irreducible quadratic' } },
          { targetId: 'pf-distinct-lin', label: { ar: 'إن لم يكن البسط مشتقة المقام $\\to$ كسور جزئية', en: 'If not $u\'/u$ $\\to$ Partial Fractions' } },
        ],
        skillIds: ['6.4.1'],
      },
      {
        id: 'usub-back',
        level: 2,
        code: '2C',
        accent: 'sky',
        shortTitle: { ar: 'تعويض عكسي', en: 'Back-Substitution' },
        shortTex: R`x^3\sqrt{x^2+4} \implies x^2=u-4`,
        title: {
          ar: 'التعويض العكسي (Back-Substitution مع بقاء حدود $x$)',
          en: 'Back-Substitution (Leftover Polynomial x-Terms)',
        },
        subtitle: {
          ar: 'مثل $\\int x^3\\sqrt{x^2+4}\\,dx$ أو $\\int \\frac{x}{(x+2)^3}\\,dx$',
          en: 'E.g. $\\int x^3\\sqrt{x^2+4}\\,dx$ or $\\int \\frac{x}{(x+2)^3}\\,dx$',
        },
        whenToUse: {
          ar: 'بعد أخذ $x^{k-1}\\,dx$ لـ $du$، يتبقى معامل من قوى $x^k$ فقط (أس فردي أمام $x^2+a^2$)؛ نحل لـ $x^k$ بدلالة $u$.',
          en: 'When peeling off $x^{k-1}\\,dx$ for $du$ leaves an integer power of $x^k$ that can be solved cleanly in terms of $u$.',
        },
        formulas: [
          R`u = ax^k + b \implies x^k = \frac{u - b}{a}, \qquad x^{k-1}\,dx = \frac{du}{ak}`,
        ],
        example: {
          integralTex: R`\int x^3\sqrt{x^2+4}\,dx`,
          firstStepTex: R`u = x^2+4 \implies x^2 = u - 4, \; x\,dx = \frac{du}{2} \implies \frac{1}{2}\int (u-4)\sqrt{u}\,du`,
          note: {
            ar: 'وجود $x^3$ (قوة فردية) مع $x^2+4$ يجعل التعويض العكسي أسرع بكثير من التعويض المثلثي!',
            en: 'An ODD outer power $x^3$ outside $\\sqrt{x^2+4}$ makes back-substitution much faster than Trig Sub!',
          },
        },
        pitfall: {
          ar: 'لا تتعجّل باختيار التعويض المثلثي إذا كان الأس الخارجي فردياً ($x, x^3, x^5$) أمام جذر $x^2 \\pm a^2$.',
          en: 'Do NOT jump to Trig Sub when an odd power like $x^3$ sits outside $\\sqrt{x^2 \\pm a^2}$ — check Back-Sub first!',
        },
        relatedLinks: [
          { targetId: 'misc-radical', label: { ar: 'تعويض الجذر الكامل $u=\\sqrt{ax+b}$', en: 'Radical Rationalizing $u=\\sqrt{ax+b}$' } },
          { targetId: 'trigsub-tan', label: { ar: 'إن كانت القوة زوجية ($x^2$ أو $1$) $\\to$ تعويض مثلثي', en: 'If outer power is even/1 $\\to$ Trig Sub' } },
        ],
        skillIds: ['4.2.2'],
      },
      {
        id: 'usub-quad-split',
        level: 2,
        code: '2D',
        accent: 'sky',
        shortTitle: { ar: 'فصل الخطي + إكمال مربع', en: 'Quad Split & Square' },
        shortTex: R`\frac{px+q}{x^2+bx+c},\; \sqrt{c+bx-x^2}`,
        title: {
          ar: 'مقام تربيعي عام: تقسيم البسط الخطي + إكمال المربع',
          en: 'Quadratic Denominator: Split Linear Numerator & Complete Square',
        },
        subtitle: {
          ar: '$\\int \\frac{px+q}{x^2+bx+c}\\,dx$ أو $\\int \\frac{dx}{\\sqrt{c+bx-x^2}}$ أو مع $(x^2+bx+c)^{3/2}$',
          en: '$\\int \\frac{px+q}{x^2+bx+c}\\,dx$, $\\int \\frac{dx}{\\sqrt{c+bx-x^2}}$, or with linear numerator + radical',
        },
        whenToUse: {
          ar: 'المقام أو داخل الجذر يحتوي ثلاثي حدود $x^2+bx+c$ مع وجود حد خطي $bx \\ne 0$، والبسط ثابت أو دالة خطية $px+q$.',
          en: 'Denominator or radical contains a quadratic with linear term $bx \\ne 0$, paired with a constant or linear numerator $px+q$.',
        },
        formulas: [
          R`\int \frac{px+q}{x^2+bx+c}\,dx = \frac{p}{2}\int \frac{2x+b}{x^2+bx+c}\,dx + \left(q - \frac{pb}{2}\right)\int \frac{dx}{(x + b/2)^2 + a^2}`,
          R`c + bx - x^2 = a^2 - (x - h)^2 \implies \int \frac{dx}{\sqrt{c+bx-x^2}} = \sin^{-1}\left(\frac{x-h}{a}\right) + C`,
        ],
        ruleSteps: [
          {
            ar: 'إن وجد بسط خطي $px+q$، شكّل مشتقة المقام $(2x+b)$ أولاً ليأخذ جزء اللوغاريتم $\\ln$ أو تعويض القوى.',
            en: 'With a linear numerator $px+q$, build $A(2x+b)+B$ so the first integral gives $\\ln$ (or power $u$-sub).',
          },
          {
            ar: 'على الجزء الثابت المتبقي، أكمل المربع $(x+b/2)^2 \\pm a^2$ ثم طبّق $\\tan^{-1}$ أو $\\sin^{-1}$ أو التعويض المثلثي.',
            en: 'For the remaining constant numerator, complete the square and apply $\\tan^{-1}$, $\\sin^{-1}$, or Trig Sub.',
          },
        ],
        relatedLinks: [
          { targetId: 'pf-irred-quad', label: { ar: 'بعد كسور جزئية لعامل تربيعي', en: 'After Partial Fractions Irreducible Quad' } },
          { targetId: 'trigsub-prep', label: { ar: 'مع جذر ومضاعف $3/2$', en: 'With Radical / $3/2$ Power $\\to$ Trig Sub' } },
        ],
        skillIds: ['6.7.5', '6.7.6', '6.7.7'],
      },
    ],
  },

  // 3. INTEGRATION BY PARTS (IBP)
  {
    id: 'ibp',
    level: 3,
    code: '3',
    accent: 'indigo',
    shortTitle: { ar: 'التكامل بالأجزاء IBP', en: 'Integration by Parts' },
    shortTex: R`\int u\,dv = uv - \int v\,du`,
    title: {
      ar: 'التكامل بالأجزاء (Integration by Parts & LIATE)',
      en: 'Integration by Parts (IBP & LIATE)',
    },
    subtitle: {
      ar: 'جداء عائلتين مختلفتين بدون علاقة اشتقاق (أو دالة $\\ln x$ / معكوس مثلثي منفردة)',
      en: 'Product of unlike function families with no inner derivative match — or standalone $\\ln x$ / inverse trig',
    },
    whenToUse: {
      ar: 'اختر $u$ حسب أولوية LIATE (لوغاريتم ← عكسية ← جبرية ← مثلثية ← أسية) بحيث تتبسط $u\'$ بينما تتكامل $dv$ بسهولة.',
      en: 'Pick $u$ via LIATE (Log → Inverse → Algebraic → Trig → Exponential) so differentiating $u$ simplifies while $dv$ integrates cleanly.',
    },
    formulas: [
      R`\int u\,dv = u\,v - \int v\,du, \qquad \text{LIATE Priority for } u:\; \mathbf{L} \to \mathbf{I} \to \mathbf{A} \to \mathbf{T} \to \mathbf{E}`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'usub-direct', label: { ar: 'تحقق أولاً: هل يكفي التعويض $u$؟', en: 'Check First: Does $u$-Sub work?' } },
      { targetId: 'trig-pure-tan-sec', label: { ar: 'ارتباط مع $\\sec^3 x$ الدوري', en: 'Connection: $\\sec^3 x$' } },
    ],
    children: [
      {
        id: 'ibp-single',
        level: 3,
        code: '3A',
        accent: 'indigo',
        shortTitle: { ar: 'دالة منفردة (dv=dx)', en: 'Single Function IBP' },
        shortTex: R`\ln x,\;\tan^{-1}x,\;\sinh^{-1}x`,
        title: {
          ar: 'دالة منفردة: $\\ln x$, $\\sin^{-1} x$, $\\tan^{-1} x$, $\\sinh^{-1} x$, $\\cosh^{-1} x$',
          en: 'Single-Function IBP ($\\ln$, Inverse Trig, Inverse Hyperbolic)',
        },
        subtitle: {
          ar: 'اضرب في $1\\,dx$: اجعل $u = f(x)$ و $dv = dx \\implies v = x$',
          en: 'Set $u = f(x)$ and $dv = dx \\implies v = x$',
        },
        whenToUse: {
          ar: 'عندما يطلب التكامل المباشر لدالة لوغاريتمية أو مثلثية عكسية أو زائدة عكسية دون أي $g\'(x)$ معها.',
          en: 'Standalone $\\ln$, inverse trig, or inverse hyperbolic function with no external derivative factor.',
        },
        formulas: [
          R`\int \ln x\,dx = x\ln x - x + C, \qquad u = f(x),\; dv = dx \implies v = x`,
        ],
        example: {
          integralTex: R`\int \tan^{-1} x\,dx`,
          firstStepTex: R`u = \tan^{-1} x, \; dv = dx \implies x\tan^{-1} x - \int \frac{x}{1+x^2}\,dx = x\tan^{-1} x - \frac{1}{2}\ln(1+x^2) + C`,
          note: {
            ar: 'التكامل المتبقي $\\int v\\,du$ يُحل فوراً بتعويض $u = 1+x^2$.',
            en: 'The leftover integral $\\int v\\,du$ immediately resolves by a quick $u$-sub.',
          },
        },
        relatedLinks: [
          { targetId: 'ibp-alg-log-inv', label: { ar: 'إذا وُجد معامل $x^p$ أمامها', en: 'If multiplied by $x^p$' } },
        ],
        skillIds: ['7.1.1'],
      },
      {
        id: 'ibp-alg-log-inv',
        level: 3,
        code: '3B',
        accent: 'indigo',
        shortTitle: { ar: 'جبرية × لوغاريتم/عكسية', en: 'Alg × Log / InvTrig' },
        shortTex: R`x^p\ln x,\; x\tan^{-1}x`,
        title: {
          ar: 'جبرية $\\times$ لوغاريتم أو معكوس مثلثي ($x^p\\ln x$, $x\\tan^{-1}x$)',
          en: 'Algebraic $\\times$ Log or Inverse Trig (L / I beats A)',
        },
        subtitle: {
          ar: 'هنا $L$ أو $I$ يغلب $A$: اجعل $u = \\ln x$ (أو $\\tan^{-1} x$) و $dv = x^p\\,dx$',
          en: 'L or I always beats A: choose $u = \\ln x$ or $\\tan^{-1} x$, and $dv = x^p\\,dx$',
        },
        whenToUse: {
          ar: 'حاصل ضرب قوة لـ $x$ (حتى لو سالبة أو كسرية مثل $x^{-2}\\ln x$) في $\\ln x$ أو $(\\ln x)^2$ أو $\\tan^{-1}x$.',
          en: 'Any power $x^p$ multiplied by $\\ln x$, $(\\ln x)^2$, $\\log_a x$, or $\\tan^{-1} x$.',
        },
        formulas: [
          R`u = \ln x \implies du = \frac{dx}{x}, \qquad dv = x^p\,dx \implies v = \frac{x^{p+1}}{p+1}`,
          R`\int x\tan^{-1} x\,dx \implies u = \tan^{-1}x,\; dv = x\,dx \implies \int \frac{x^2}{1+x^2}\,dx = \int \left(1 - \frac{1}{1+x^2}\right)\,dx`,
        ],
        pitfall: {
          ar: 'خطأ قاتل: اختيار $u = x^p$ مع $\\ln x$ يزيد تعقيد التكامل ولا يجعلك تتخلص من اللوغاريتم!',
          en: 'Critical mistake: choosing $u=x^p$ against $\\ln x$ traps you — $\\ln x$ must always be differentiated away as $u$!',
        },
        relatedLinks: [
          { targetId: 'pf-longdiv', label: { ar: 'تبسيط $\\frac{x^2}{1+x^2}$ القسمة/جمع وطرح 1', en: 'Improper rational trick in $x\\tan^{-1}x$' } },
          { targetId: 'std-inv-trig', label: { ar: 'جدول $\\tan^{-1}$ للناتج النهائي', en: '$\\tan^{-1}$ finish' } },
        ],
        skillIds: ['7.1.2', '7.1.3'],
      },
      {
        id: 'ibp-poly-exp-trig',
        level: 3,
        code: '3C',
        accent: 'indigo',
        shortTitle: { ar: 'كثيرة حدود × أسية/مثلثية', en: 'Poly × Exp / Trig' },
        shortTex: R`x^n e^{ax},\; x^n\cos(bx)`,
        title: {
          ar: 'كثيرة حدود $x^n \\times$ أسية أو مثلثية أو زائدية (متكرر / جدولي)',
          en: 'Polynomial $x^n \\times$ Exp / Trig / Hyp (Repeated / Tabular)',
        },
        subtitle: {
          ar: 'هنا $A$ يغلب $T, E$: اختر $u = x^n$ لتتناقص الدرجة حتى الصفر',
          en: 'Here A beats T and E: pick $u = x^n$ so repeated differentiation terminates at $0$',
        },
        whenToUse: {
          ar: '$x^n e^{ax}$، $x^n \\sin(bx)$، $x^n \\cos(bx)$، $x\\sinh x$، $x\\sec^2 x$. استخدم الطريقة الجدولية عندما يكون $n \\ge 2$.',
          en: '$x^n e^{ax}$, $x^n \\sin(bx)$, $x^n \\cos(bx)$, $x\\sinh x$, or $x\\sec^2 x$. Use tabular IBP for $n \\ge 2$.',
        },
        formulas: [
          R`u = x^n \xrightarrow{\frac{d}{dx}} nx^{n-1} \to \dots \to 0, \qquad dv = e^{ax}\,dx,\; \cos(bx)\,dx,\; \sec^2 x\,dx`,
        ],
        relatedLinks: [
          { targetId: 'ibp-cyclic', label: { ar: 'إن كان العاملان $T$ و$E$ معاً (بدون $x^n$)', en: 'If both factors are Trig and Exp' } },
          { targetId: 'ibp-prep', label: { ar: 'إذا كان الأس $x^2$ (مثل $x^5 e^{x^2}$)', en: 'If exponent is nonlinear like $x^5 e^{x^2}$' } },
        ],
        skillIds: ['7.1.4'],
      },
      {
        id: 'ibp-cyclic',
        level: 3,
        code: '3D',
        accent: 'indigo',
        shortTitle: { ar: 'أجزاء دوري (مرتين)', en: 'Cyclic IBP (2×)' },
        shortTex: R`e^{ax}\sin(bx),\; \sec^3 x`,
        title: {
          ar: 'التكامل بالأجزاء الدوري (Cyclic / Boomerang IBP)',
          en: 'Cyclic (Boomerang) IBP: Exp $\\times$ Trig & $\\sec^3 x$',
        },
        subtitle: {
          ar: '$\\int e^{ax}\\sin(bx)\\,dx$، $\\int e^{ax}\\cos(bx)\\,dx$، و$\\int \\sec^3 x\\,dx$',
          en: 'Apply IBP twice keeping the same choice, then solve $I = (\\dots) - kI$ linearly',
        },
        whenToUse: {
          ar: 'كلا العاملين لا ينتهي اشتقاقه عند الصفر ($e^{ax}$ ومثلثية $\\sin/\\cos$) أو $\\sec^3 x$ حيث يعود نفس التكامل $I$ بعد خطوتين.',
          en: 'Neither factor vanishes on differentiation ($e^{ax}$ with $\\sin(bx)$ or $\\cos(bx)$, plus $\\sec^3 x$).',
        },
        formulas: [
          R`I = \int e^{ax}\sin(bx)\,dx \xrightarrow{\text{2 IBP steps}} I = \text{terms} - kI \implies (1+k)I = \text{terms}`,
          R`\int \sec^3 x\,dx = \frac{1}{2}\bigl(\sec x\tan x + \ln|\sec x+\tan x|\bigr) + C`,
        ],
        pitfall: {
          ar: 'تبديل نوع $u$ في الخطوة الثانية يعيدك إلى $0=0$! ثبّت اختيار $u$ (إما الأسية في الخطوتين أو المثلثية في الخطوتين)، ولا تنسَ $+C$ بعد القسمة على $(1+k)$.',
          en: 'Never swap which type is $u$ on step 2 (gives $0=0$). Always keep $u$ consistent and add $+C$ at the end.',
        },
        relatedLinks: [
          { targetId: 'trig-pure-tan-sec', label: { ar: 'فرع قوى القاطع الفردية $\\sec^3 x$', en: 'Branch: Odd Powers $\\sec^3 x$' } },
        ],
        skillIds: ['7.1.5'],
      },
      {
        id: 'ibp-prep',
        level: 3,
        code: '3E',
        accent: 'indigo',
        shortTitle: { ar: 'تعويض تمهيدي + IBP', en: 'Prep Sub + IBP' },
        shortTex: R`x^5 e^{x^2},\; e^{\sqrt{x}},\; x\cos^2 x`,
        title: {
          ar: 'تعويض تمهيدي أو متطابقة نصف زاوية تسبق الأجزاء',
          en: 'Preliminary Substitution or Identity Before IBP',
        },
        subtitle: {
          ar: 'مثل $\\int x^5 e^{x^2}\\,dx$، $\\int e^{\\sqrt{x}}\\,dx$، $\\int \\sec^2 x\\ln(\\sin x)\\,dx$، $\\int x\\cos^2 x\\,dx$',
          en: 'Simplify inner argument $w=x^2$, $\\sqrt{x}$, $\\sin x$, or reduce $\\cos^2 x$ first, then apply IBP',
        },
        whenToUse: {
          ar: 'الدالة تشبه IBP لكن وجود جذر $\\sqrt{x}$ أو $x^2$ داخل الدالة أو تربيع مثلثي $\\cos^2 x$ يمنع تكامل $dv$ مباشرة.',
          en: 'Looks like IBP, but an inner $\\sqrt{x}$, $x^2$, or $\\cos^2 x$ prevents direct integration of $dv$.',
        },
        formulas: [
          R`w = \sqrt{x} \implies dx = 2w\,dw \implies \int e^{\sqrt{x}}\,dx = \int 2w e^w\,dw`,
          R`w = x^2 \implies \int x^5 e^{x^2}\,dx = \frac{1}{2}\int w^2 e^w\,dw, \qquad \cos^2 x = \frac{1+\cos 2x}{2}`,
        ],
        relatedLinks: [
          { targetId: 'ibp-poly-exp-trig', label: { ar: 'ثم أكمل بالأجزاء المتكرر', en: 'Then solve via Repeated IBP' } },
          { targetId: 'misc-radical', label: { ar: 'علاقة مع تعويض الجذر $u=\\sqrt{x}$', en: 'Relation: Radical Substitution' } },
          { targetId: 'trig-sincos-even', label: { ar: 'متطابقة نصف الزاوية', en: 'Half-Angle Identity' } },
        ],
        skillIds: ['7.1.6'],
      },
    ],
  },

  // 4. TRIGONOMETRIC INTEGRALS
  {
    id: 'trig-int',
    level: 4,
    code: '4',
    accent: 'violet',
    shortTitle: { ar: 'التكاملات المثلثية', en: 'Trig Integrals' },
    shortTex: R`\sin^m x\cos^n x,\; \tan^m x\sec^n x`,
    title: {
      ar: 'التكاملات المثلثية (Trigonometric Integrals)',
      en: 'Trigonometric Integrals',
    },
    subtitle: {
      ar: 'قوى $\\sin/\\cos$، قوى $\\tan/\\sec$ (أو $\\cot/\\csc$)، متطابقات نصف الزاوية، أو زوايا مختلفة',
      en: 'Powers of $\\sin/\\cos$, powers of $\\tan/\\sec$, radical trig forms, or different-angle products',
    },
    whenToUse: {
      ar: 'بعد تعويض الزاوية، راقب: هل الأس فردي أم جميع الأسس زوجية أم الزوايا مختلفة؟',
      en: 'Branch by parity (odd vs all even powers) or whether angle multipliers differ.',
    },
    formulas: [
      R`\sin^2 u + \cos^2 u = 1, \qquad 1 + \tan^2 u = \sec^2 u, \qquad \sin^2 u = \frac{1-\cos 2u}{2},\; \cos^2 u = \frac{1+\cos 2u}{2}`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'trig-sub', label: { ar: 'كثير من التعويض المثلثي يؤول إلى هذا الفرع', en: 'Trig Sub outputs land here' } },
      { targetId: 'misc-weierstrass', label: { ar: 'إذا ظهر كسر مثل $\\frac{1}{a+b\\cos x+c\\sin x}$', en: 'Rational $\\sin/\\cos$ denominator $\\to$ Weierstrass' } },
    ],
    children: [
      {
        id: 'trig-sincos-odd',
        level: 4,
        code: '4A',
        accent: 'violet',
        shortTitle: { ar: 'قوى sin/cos — أس فردي', en: 'Odd sin/cos Power' },
        shortTex: R`\text{Odd: }\sin^2+\cos^2=1`,
        title: {
          ar: 'قوى $\\sin^m x\\cos^n x$: وجود أس صحيح موجب فردي',
          en: 'Powers of $\\sin^m x\\cos^n x$: Positive Odd Power Present',
        },
        subtitle: {
          ar: 'اسحب عاملاً واحداً من القوة الفردية لـ $du$ وحوّل الباقي بـ $\\sin^2 + \\cos^2 = 1$',
          en: 'Peel one factor from the odd power for $du$; convert the remaining even part via $\\sin^2+\\cos^2=1$',
        },
        whenToUse: {
          ar: 'متى ما كان أحد الأسين ($m$ للـ $\\sin$ أو $n$ للـ $\\cos$) عدداً صحيحاً موجباً فردياً (مثل $\\sin^3 x\\sqrt{\\cos x}$).',
          en: 'Whenever at least one exponent ($m$ or $n$) is a positive odd integer (even if the other is fractional or zero).',
        },
        formulas: [
          R`\text{Odd } \sin^{2k+1} x \implies \text{save } \sin x\,dx,\; \text{set } u = \cos x \;(\sin^2 x = 1-\cos^2 x)`,
          R`\text{Odd } \cos^{2k+1} x \implies \text{save } \cos x\,dx,\; \text{set } u = \sin x \;(\cos^2 x = 1-\sin^2 x)`,
        ],
        relatedLinks: [
          { targetId: 'trig-sincos-even', label: { ar: 'إذا كان جميع الأسس زوجية', en: 'If both powers are even' } },
          { targetId: 'usub-direct', label: { ar: 'الناتج تعويض مباشر في $u$', en: 'Completes by Direct $u$-Sub' } },
        ],
        skillIds: ['7.2.1'],
      },
      {
        id: 'trig-sincos-even',
        level: 4,
        code: '4B',
        accent: 'violet',
        shortTitle: { ar: 'قوى sin/cos — زوجية فقط', en: 'Even sin/cos Powers' },
        shortTex: R`\frac{1 \mp \cos 2u}{2}`,
        title: {
          ar: 'قوى $\\sin^m(ax)\\cos^n(ax)$: جميع الأسس زوجية',
          en: 'Powers of $\\sin^m(ax)\\cos^n(ax)$: Even Powers Only',
        },
        subtitle: {
          ar: 'لا يوجد عامل فردي للسحب $\\implies$ متطابقات نصف الزاوية (خفض الأس)',
          en: 'No odd power to peel $\\implies$ half-angle power-reduction identities',
        },
        whenToUse: {
          ar: '$\\int \\sin^2 x\\,dx$، $\\int \\cos^4 x\\,dx$، $\\int \\sin^2 x\\cos^2 x\\,dx$ (الخطوة الشائعة بعد تعويض مثلثي).',
          en: 'All exponents are non-negative even integers, such as $\\sin^2 x\\cos^2 x$ or $\\cos^4 x$.',
        },
        formulas: [
          R`\sin^2 u = \frac{1 - \cos(2u)}{2}, \qquad \cos^2 u = \frac{1 + \cos(2u)}{2}, \qquad \sin u\cos u = \frac{\sin(2u)}{2}`,
        ],
        pitfall: {
          ar: 'مشتقة $\\cos(2x)$ تُنتج قسماً على $2$ عند التكامل، وإذا كانت الزاوية أصلاً $3x$ تصبح في نصف الزاوية $6x$!',
          en: 'Remember to double the inner angle every time you apply half-angle reduction (e.g., $3x \\to 6x$).',
        },
        relatedLinks: [
          { targetId: 'trigsub-sin', label: { ar: 'تظهر بكثرة بعد $x=a\\sin\\theta$', en: 'Commonly follows $x=a\\sin\\theta$' } },
          { targetId: 'ibp-prep', label: { ar: 'مع $x\\cos^2 x$ للأجزاء', en: 'Pair with $x$ inside IBP Prep' } },
        ],
        skillIds: ['7.2.2'],
      },
      {
        id: 'trig-tansec-evensec',
        level: 4,
        code: '4C',
        accent: 'violet',
        shortTitle: { ar: 'tan/sec — أس sec زوجي', en: 'Even sec Power' },
        shortTex: R`n\text{ even: }u=\tan x`,
        title: {
          ar: 'قوى $\\tan^m x\\sec^n x$: أس $\\sec x$ زوجي موجب ($n \\ge 2$)',
          en: 'Powers of $\\tan^m x\\sec^n x$: Even Power of $\\sec x$',
        },
        subtitle: {
          ar: 'احفظ $\\sec^2 x\\,dx$ لـ $du$ واجعل $u = \\tan x$ باستخدام $\\sec^2 x = 1 + \\tan^2 x$',
          en: 'Save $\\sec^2 x\\,dx$ for $du$, convert remaining $\\sec^2 x$ to $1+\\tan^2 x$, set $u=\\tan x$',
        },
        whenToUse: {
          ar: 'عندما يكون أس $\\sec x$ عدداً زوجياً موجباً ($2, 4, 6, \\dots$) أياً كان أس $\\tan x$ (ومثلها $\\csc^n x$ الزوجي مع $u=\\cot x$).',
          en: 'When $n$ is a positive even integer (similarly, even $\\csc^n x$ saves $\\csc^2 x\\,dx$ with $u=\\cot x$).',
        },
        formulas: [
          R`u = \tan x \implies du = \sec^2 x\,dx, \qquad \sec^2 x = 1 + \tan^2 x`,
        ],
        relatedLinks: [
          { targetId: 'trig-tansec-oddtan', label: { ar: 'إذا كان أس $\\tan$ فردياً', en: 'Case: Odd power of $\\tan$' } },
        ],
        skillIds: ['7.2.3'],
      },
      {
        id: 'trig-tansec-oddtan',
        level: 4,
        code: '4D',
        accent: 'violet',
        shortTitle: { ar: 'tan/sec — أس tan فردي', en: 'Odd tan Power' },
        shortTex: R`m\text{ odd: }u=\sec x`,
        title: {
          ar: 'قوى $\\tan^m x\\sec^n x$: أس $\\tan x$ فردي موجب ($m,n \\ge 1$)',
          en: 'Powers of $\\tan^m x\\sec^n x$: Odd Power of $\\tan x$',
        },
        subtitle: {
          ar: 'اسحب $\\sec x\\tan x\\,dx$ لـ $du$ واجعل $u = \\sec x$ باستخدام $\\tan^2 x = \\sec^2 x - 1$',
          en: 'Peel $\\sec x\\tan x\\,dx$ for $du$, convert remaining $\\tan^2 x$ to $\\sec^2 x - 1$, set $u = \\sec x$',
        },
        whenToUse: {
          ar: 'عندما يكون أس $\\tan x$ فردياً موجباً ويكون هناك على الأقل $\\sec x$ واحدة (أو مع $\\tan^m x$ حيث نستبدل عند الحاجة).',
          en: 'When $\\tan x$ has a positive odd power paired with at least one factor of $\\sec x$ (similarly odd $\\cot$ with $\\csc$: $u=\\csc x$).',
        },
        formulas: [
          R`u = \sec x \implies du = \sec x\tan x\,dx, \qquad \tan^2 x = \sec^2 x - 1`,
        ],
        relatedLinks: [
          { targetId: 'trig-tansec-evensec', label: { ar: 'مقارنة: أس $\\sec$ زوجي', en: 'Compare: Even $\\sec$ power' } },
          { targetId: 'trig-pure-tan-sec', label: { ar: 'إن لم يكن هناك $\\sec x$ أو بقي $\\sec^3 x$', en: 'Pure $\\tan^2 x$ or odd $\\sec^3 x$' } },
        ],
        skillIds: ['7.2.4'],
      },
      {
        id: 'trig-pure-tan-sec',
        level: 4,
        code: '4E',
        accent: 'violet',
        shortTitle: { ar: 'tan² و sec³ وجذور', en: 'Pure tan² & sec³' },
        shortTex: R`\tan^2 x,\; \sec^3 x,\; |\cos x|`,
        title: {
          ar: 'حالات خاصة: $\\tan^2 x$، $\\sec^3 x$، وتبسيط الجذور المثلثية',
          en: 'Pure $\\tan^2 x$, Odd $\\sec^3 x$ & Radical Trig Simplification',
        },
        subtitle: {
          ar: '$\\tan^2 x = \\sec^2 x - 1$، $\\sec^3 x$ بالأجزاء الدورية، وتبسيط $\\sqrt{1-\\sin^2 x} = |\\cos x|$',
          en: 'Rewrite $\\tan^2 x = \\sec^2 x - 1$, use cyclic IBP for $\\sec^3 x$, simplify $\\sqrt{1-\\sin^2 x}=|\\cos x|$',
        },
        whenToUse: {
          ar: 'عندما تأتي $\\tan^n x$ منفردة أو $\\sec^3 x$ (مشهورة جداً بعد تعويض $x=a\\tan\\theta$) أو جذور مثلثية تنفك بمتطابقة فيثاغورس.',
          en: 'Standalone $\\tan^2 x$, odd $\\sec$ powers like $\\sec^3 x$ (common after $x=a\\tan\\theta$), or radical trig expressions.',
        },
        formulas: [
          R`\int \tan^2 x\,dx = \int (\sec^2 x - 1)\,dx = \tan x - x + C`,
          R`\int \sec^3 x\,dx = \frac{1}{2}\sec x\tan x + \frac{1}{2}\ln|\sec x + \tan x| + C`,
        ],
        relatedLinks: [
          { targetId: 'ibp-cyclic', label: { ar: 'اشتقاق $\\sec^3 x$ بالأجزاء الدورية', en: 'Cyclic IBP proof of $\\sec^3 x$' } },
          { targetId: 'trigsub-tan', label: { ar: 'مصدر شائع لـ $\\sec^3\\theta$: $\\int \\sqrt{a^2+x^2}\\,dx$', en: 'Triggered by $\\sqrt{a^2+x^2}$' } },
        ],
        skillIds: ['7.2.5'],
      },
      {
        id: 'trig-prod-sum',
        level: 4,
        code: '4F',
        accent: 'violet',
        shortTitle: { ar: 'زوايا مختلفة (ضرب←جمع)', en: 'Product-to-Sum' },
        shortTex: R`\cos(Ax)\cos(Bx)`,
        title: {
          ar: 'زوايا مختلفة: متطابقات تحويل الضرب إلى جمع',
          en: 'Different Angles ($Ax, Bx$): Product-to-Sum Identities',
        },
        subtitle: {
          ar: 'مثل $\\int \\cos(4x)\\cos(2x)\\,dx$ أو $\\int \\frac{\\cos 2x}{\\sec 5x}\\,dx = \\int \\cos 2x\\cos 5x\\,dx$',
          en: 'Converts $\\sin(Ax)\\cos(Bx)$, $\\cos(Ax)\\cos(Bx)$, or $\\sin(Ax)\\sin(Bx)$ into sums',
        },
        whenToUse: {
          ar: 'عندما تضرب دالتان مثلثيتان بزوايا مختلفة ($Ax \\ne Bx$) حتى لو كانت إحداهما $\\frac{1}{\\sec(Bx)} = \\cos(Bx)$.',
          en: 'Product of $\\sin$/$\\cos$ with different frequency coefficients (watch for $1/\\sec(Bx)$!).',
        },
        formulas: [
          R`\cos A\cos B = \frac{1}{2}[\cos(A-B) + \cos(A+B)], \qquad \sin A\sin B = \frac{1}{2}[\cos(A-B) - \cos(A+B)]`,
          R`\sin A\cos B = \frac{1}{2}[\sin(A-B) + \sin(A+B)]`,
        ],
        relatedLinks: [
          { targetId: 'misc-weierstrass', label: { ar: 'إن كانت نفس الزاوية وفي المقام $a+b\\cos x+c\\sin x$', en: 'If denominator is $a+b\\cos x+c\\sin x$' } },
        ],
        skillIds: ['7.2.6'],
      },
    ],
  },

  // 5. TRIGONOMETRIC SUBSTITUTION
  {
    id: 'trig-sub',
    level: 5,
    code: '5',
    accent: 'amber',
    shortTitle: { ar: 'التعويض المثلثي', en: 'Trig Substitution' },
    shortTex: R`\sqrt{a^2-u^2},\; \sqrt{a^2+u^2},\; \sqrt{u^2-a^2}`,
    title: {
      ar: 'التعويض المثلثي (Trigonometric Substitution)',
      en: 'Trigonometric Substitution',
    },
    subtitle: {
      ar: 'وجود $\\sqrt{a^2-u^2}$ أو $\\sqrt{a^2+u^2}$ أو $\\sqrt{u^2-a^2}$ (أو قوى $3/2$, $2$) بدون إمكانية التعويض البسيط $u$',
      en: 'Quadratic expressions $\\sqrt{a^2-u^2}$, $\\sqrt{a^2+u^2}$, $\\sqrt{u^2-a^2}$ (or $(a^2+u^2)^2$) when $u$-sub does not cancel',
    },
    whenToUse: {
      ar: 'استخدمه بعد التأكد من عدم إمكانية حل التكامل بتعويض $u$ البسيط أو القوانين العكسية المباشرة — وبعد إكمال المربع إن وُجد حد $bx$.',
      en: 'Use only after verifying simple $u$-sub/back-sub and direct inverse forms do not apply. Complete the square first if $bx \\ne 0$.',
    },
    formulas: [
      R`\sqrt{a^2 - u^2} \to u = a\sin\theta, \qquad \sqrt{a^2 + u^2} \to u = a\tan\theta, \qquad \sqrt{u^2 - a^2} \to u = a\sec\theta`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'usub-back', label: { ar: 'قارن: إذا كان الخارج $x^3$ يكفي التعويض العكسي', en: 'Check First: Odd $x^3$ outside $\\to$ Back-Sub' } },
      { targetId: 'trig-int', label: { ar: 'الخطوة التالية: تكامل مثلثي في $\\theta$', en: 'Next Step: Trig Integral in $\\theta$' } },
    ],
    children: [
      {
        id: 'trigsub-prep',
        level: 5,
        code: '5A',
        accent: 'amber',
        shortTitle: { ar: 'إكمال مربع / فصل خطي', en: 'Prep: Square / Split' },
        shortTex: R`x^2+bx+c \to (x+h)^2 \pm a^2`,
        title: {
          ar: 'تجهيز قبل التعويض: إكمال المربع أو فصل البسط الخطي',
          en: 'Preparation: Complete the Square or Split Linear Numerator',
        },
        subtitle: {
          ar: 'حالة $x^2+bx+c$ ($bx \\ne 0$) أو وجود بسط $(px+q)$ مع جذر تربيعي',
          en: 'Handles $\\sqrt{x^2+bx+c}$ ($bx\\ne 0$) or $(px+q)$ multiplying a quadratic radical',
        },
        whenToUse: {
          ar: 'دائماً أكمل المربع إذا كان تحت الجذر $x^2+bx+c$ (أو $x^2\\pm kx$)، وافصل البسط الخطي لتخليص جزء $u$-sub السريع أولاً.',
          en: 'Always complete the square if a linear $bx$ term appears under the radical, and split linear numerators to pull out a quick $u$-sub first.',
        },
        formulas: [
          R`x^2 + bx + c = \left(x + \frac{b}{2}\right)^2 \pm a^2, \qquad \int \frac{px+q}{(a^2+x^2)^{3/2}}\,dx = p\int \frac{x\,dx}{(a^2+x^2)^{3/2}} + q\int \frac{dx}{(a^2+x^2)^{3/2}}`,
        ],
        relatedLinks: [
          { targetId: 'usub-quad-split', label: { ar: 'تطبيق مشابه بدون جذور في المقام', en: 'Same trick without radical' } },
          { targetId: 'trigsub-tan', label: { ar: 'ثم طبّق الحالة المثلثية المناسبة', en: 'Then pick $a\\sin/a\\tan/a\\sec$' } },
        ],
        skillIds: ['7.3.4', '7.3.5'],
      },
      {
        id: 'trigsub-sin',
        level: 5,
        code: '5B',
        accent: 'amber',
        shortTitle: { ar: 'تعويض u = a sinθ', en: 'Sub u = a sinθ' },
        shortTex: R`\sqrt{a^2-u^2} \implies u=a\sin\theta`,
        title: {
          ar: 'صورة $\\sqrt{a^2 - u^2}$ أو $(a^2 - u^2)^{3/2} \\implies u = a\\sin\\theta$',
          en: '$\\sqrt{a^2 - u^2}$ or $(a^2 - u^2)^{3/2} \\implies u = a\\sin\\theta$',
        },
        subtitle: {
          ar: '$du = a\\cos\\theta\\,d\\theta$ و $\\sqrt{a^2-u^2} = a\\cos\\theta$ على $(-\\frac{\\pi}{2}, \\frac{\\pi}{2})$',
          en: 'Converts radical to $a\\cos\\theta$; return to $x$ via reference triangle $\\sin\\theta = u/a$',
        },
        whenToUse: {
          ar: 'عند ظهور $\\sqrt{a^2-u^2}$ أو $(a^2-u^2)^{3/2}$ دون وجود $u\'$ كافٍ للتعويض المباشر.',
          en: 'Use when $\\sqrt{a^2-u^2}$ or $(a^2-u^2)^{3/2}$ appears without a matching $u\'$ for $u$-sub (and not a direct $\\sin^{-1}$ denominator).',
        },
        formulas: [
          R`u = a\sin\theta, \qquad du = a\cos\theta\,d\theta, \qquad \sqrt{a^2-u^2} = a\cos\theta`,
        ],
        relatedLinks: [
          { targetId: 'std-inv-trig', label: { ar: 'إن كان $\\int \\frac{du}{\\sqrt{a^2-u^2}}$ يكفي $\\sin^{-1}$ مباشرة!', en: 'Wait: $\\int \\frac{du}{\\sqrt{a^2-u^2}}$ is directly $\\sin^{-1}$!' } },
          { targetId: 'trig-sincos-even', label: { ar: 'بعد التعويض يظهر عادةً $\\int \\cos^2\\theta\\,d\\theta$', en: 'Often yields $\\cos^2\\theta$ (half-angle)' } },
        ],
        skillIds: ['7.3.1'],
      },
      {
        id: 'trigsub-tan',
        level: 5,
        code: '5C',
        accent: 'amber',
        shortTitle: { ar: 'تعويض u = a tanθ', en: 'Sub u = a tanθ' },
        shortTex: R`\sqrt{a^2+u^2} \implies u=a\tan\theta`,
        title: {
          ar: 'صورة $\\sqrt{a^2 + u^2}$ أو $(a^2 + u^2)^2 \\implies u = a\\tan\\theta$',
          en: '$\\sqrt{a^2 + u^2}$ or $(a^2 + u^2)^2 \\implies u = a\\tan\\theta$',
        },
        subtitle: {
          ar: 'ملاحظة: لـ $\\sqrt{4x^2+16}$ اجعل $u = 2x = 4\\tan\\theta \\implies x = 2\\tan\\theta$',
          en: 'Notice coefficient scaling: for $\\sqrt{4x^2+16}$, set $2x = 4\\tan\\theta \\implies x = 2\\tan\\theta$',
        },
        whenToUse: {
          ar: 'عند ظهور $\\sqrt{a^2+u^2}$ في البسط أو مع قوى مثل $x^2\\sqrt{a^2+u^2}$ أو $(a^2+u^2)^2$ في المقام.',
          en: 'Use when $\\sqrt{a^2+u^2}$, $x^2\\sqrt{a^2+u^2}$, or $(a^2+u^2)^2$ appears without an odd $u\'$ factor.',
        },
        formulas: [
          R`u = a\tan\theta, \qquad du = a\sec^2\theta\,d\theta, \qquad \sqrt{a^2+u^2} = a\sec\theta`,
        ],
        example: {
          integralTex: R`\int \frac{dx}{(a^2 + x^2)^2}`,
          firstStepTex: R`x = a\tan\theta \implies \frac{1}{a^3}\int \cos^2\theta\,d\theta`,
          note: {
            ar: 'حتى بدون جذر، $(a^2+x^2)^2$ في المقام يُحل بسرعة بتعويض $x=a\\tan\\theta$.',
            en: 'Even without a square root, $(a^2+x^2)^2$ in a denominator simplifies directly via $x=a\\tan\\theta$.',
          },
        },
        relatedLinks: [
          { targetId: 'pf-rep-quad', label: { ar: 'يُستخدم داخل الكسور الجزئية التربيعية المكررة', en: 'Used inside Repeated Irreducible Quadratics' } },
          { targetId: 'trig-pure-tan-sec', label: { ar: 'لـ $\\int \\sqrt{a^2+x^2}\\,dx$ تظهر $\\int \\sec^3\\theta\\,d\\theta$', en: '$\\int \\sqrt{a^2+x^2}\\,dx$ produces $\\sec^3\\theta$' } },
        ],
        skillIds: ['7.3.2'],
      },
      {
        id: 'trigsub-sec',
        level: 5,
        code: '5D',
        accent: 'amber',
        shortTitle: { ar: 'تعويض u = a secθ', en: 'Sub u = a secθ' },
        shortTex: R`\sqrt{u^2-a^2} \implies u=a\sec\theta`,
        title: {
          ar: 'صورة $\\sqrt{u^2 - a^2}$ أو $(u^2 - a^2)^{3/2} \\implies u = a\\sec\\theta$',
          en: '$\\sqrt{u^2 - a^2}$ or $(u^2 - a^2)^{3/2} \\implies u = a\\sec\\theta$',
        },
        subtitle: {
          ar: '$du = a\\sec\\theta\\tan\\theta\\,d\\theta$ و $\\sqrt{u^2-a^2} = a\\tan\\theta$',
          en: 'Converts radical to $a\\tan\\theta$; draw the reference triangle $\\sec\\theta = u/a$',
        },
        whenToUse: {
          ar: 'عند ظهور $\\sqrt{u^2-a^2}$ في البسط أو مع قوى أخرى في المقام مثل $x^4$ (خارج نطاق $\\cosh^{-1}$ و$\\sec^{-1}$ المباشرين).',
          en: 'Use when $\\sqrt{u^2-a^2}$ or $(u^2-a^2)^{3/2}$ appears in numerator or over extra $x^k$ powers.',
        },
        formulas: [
          R`u = a\sec\theta, \qquad du = a\sec\theta\tan\theta\,d\theta, \qquad \sqrt{u^2-a^2} = a\tan\theta`,
        ],
        relatedLinks: [
          { targetId: 'std-inv-hyp', label: { ar: 'لـ $\\int \\frac{du}{\\sqrt{u^2-a^2}}$: الأسرع $\\cosh^{-1}(u/a)$', en: 'For $\\int \\frac{du}{\\sqrt{u^2-a^2}}$, $\\cosh^{-1}$ is faster' } },
          { targetId: 'std-inv-trig', label: { ar: 'لـ $\\int \\frac{du}{u\\sqrt{u^2-a^2}}$: الأسرع $\\frac{1}{a}\\sec^{-1}$', en: 'For $\\int \\frac{du}{u\\sqrt{u^2-a^2}}$, $\\sec^{-1}$ is direct' } },
        ],
        skillIds: ['7.3.3'],
      },
    ],
  },

  // 6. RATIONAL FUNCTIONS & PARTIAL FRACTIONS
  {
    id: 'partial-frac',
    level: 6,
    code: '6',
    accent: 'rose',
    shortTitle: { ar: 'الكسور الجزئية', en: 'Partial Fractions' },
    shortTex: R`\frac{P(x)}{Q(x)} \;\;(\deg P < \deg Q?)`,
    title: {
      ar: 'الدوال الكسرية والكسور الجزئية (Partial Fractions)',
      en: 'Rational Functions & Partial Fractions',
    },
    subtitle: {
      ar: 'قسمة كثيرة حدود على كثيرة حدود $\\frac{P(x)}{Q(x)}$: افحص الدرجة أولاً ثم حلّل المقام $Q(x)$',
      en: 'Ratio of polynomials $P(x)/Q(x)$: check degree first ($\\deg P < \\deg Q$?), then factor denominator $Q(x)$',
    },
    whenToUse: {
      ar: 'بعد التأكد أن البسط ليس $u\'$ للمقام وأن الدالة كسرية بحدود متعددة في المقام (مثل $x^2-a^2$ أو عامل خطي + تربيعي).',
      en: 'Use on rational functions once $u\'/u$ and simple table forms are ruled out. Always check $\\deg P < \\deg Q$ first!',
    },
    formulas: [
      R`\int \frac{P(x)}{Q(x)}\,dx \quad\xrightarrow{\text{if }\deg P \ge \deg Q}\quad \text{Long Division first!} \quad\longrightarrow\quad \text{Factor } Q(x)`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'usub-log', label: { ar: 'تحقق أولاً: هل البسط $k\\cdot Q\'(x)$؟', en: 'Check First: Is numerator $k\\cdot Q\'(x)$?' } },
      { targetId: 'misc-weierstrass', label: { ar: 'تعويض Weierstrass يؤول غالباً هنا', en: 'Weierstrass output often lands here' } },
    ],
    children: [
      {
        id: 'pf-longdiv',
        level: 6,
        code: '6A',
        accent: 'rose',
        shortTitle: { ar: 'قسمة مطولة أولاً', en: 'Long Division First' },
        shortTex: R`\deg P \ge \deg Q \implies \text{Divide}`,
        title: {
          ar: 'بوابة الكسر غير الفعلي ($\\deg P \\ge \\deg Q$): القسمة المطولة أولاً!',
          en: 'Improper Rational Gatekeeper ($\\deg P \\ge \\deg Q$): Long Division First',
        },
        subtitle: {
          ar: 'تنطبق حتى عندما تتساوى الدرجتان مثل $\\frac{x^2}{x^2-x-2}$ أو $\\frac{x^3+3}{(x+1)(x^2+1)}$',
          en: 'Even EQUAL degrees ($\\deg P = \\deg Q$) are improper and MUST be divided first!',
        },
        whenToUse: {
          ar: 'درجة البسط أكبر من أو تساوي درجة المقام. لا تكتب أبداً كسوراً جزئية قبل القسمة المطولة!',
          en: 'Whenever highest power in $P(x)$ is greater than OR EQUAL to highest power in $Q(x)$.',
        },
        formulas: [
          R`\frac{P(x)}{Q(x)} = \text{Quotient}(x) + \frac{R(x)}{Q(x)} \qquad (\deg R < \deg Q)`,
        ],
        pitfall: {
          ar: 'الخطأ الأكثر شيوعاً في الميد الثاني والنهائي: تجاهل القسمة المطولة عند تساوي درجتي البسط والمقام فيعطي ثوابت خاطئة تماماً!',
          en: 'Top exam blunder: setting up partial fractions directly on $\\frac{x^2}{x^2-1}$ without dividing first gives wrong constants!',
        },
        relatedLinks: [
          { targetId: 'pf-distinct-lin', label: { ar: 'ثم حلّل الباقي $\\frac{R(x)}{Q(x)}$', en: 'Then decompose remainder $\\frac{R}{Q}$' } },
          { targetId: 'ibp-alg-log-inv', label: { ar: 'تظهر أيضاً في $\\int x\\tan^{-1}x\\,dx$', en: 'Trick also appears in $x\\tan^{-1}x$' } },
        ],
        skillIds: ['7.4.5'],
      },
      {
        id: 'pf-distinct-lin',
        level: 6,
        code: '6B',
        accent: 'rose',
        shortTitle: { ar: 'خطية متمايزة', en: 'Distinct Linear' },
        shortTex: R`\frac{A_1}{x-r_1} + \frac{A_2}{x-r_2}`,
        title: {
          ar: 'عوامل خطية غير مكررة $(x-r_1)(x-r_2)\\cdots$',
          en: 'Distinct Linear Factors',
        },
        subtitle: {
          ar: 'لكل عامل خطي ثابت واحد $A_i/(x-r_i)$ — الناتج دائماً مجموع لوغاريتمات $\\ln$',
          en: 'One constant $A_i$ per factor; solve rapidly by plugging roots $x = r_i$',
        },
        whenToUse: {
          ar: 'بعد التأكد من أن $\\deg P < \\deg Q$ وتحلّل المقام إلى أقواس خطية مختلفة غير مكررة.',
          en: 'Use once $\\deg P < \\deg Q$ and $Q(x)$ factors into non-repeating linear terms.',
        },
        formulas: [
          R`\frac{P(x)}{(x-r_1)(x-r_2)\cdots(x-r_k)} = \frac{A_1}{x-r_1} + \frac{A_2}{x-r_2} + \dots + \frac{A_k}{x-r_k}`,
        ],
        relatedLinks: [
          { targetId: 'std-inv-hyp', label: { ar: 'تطابق مع $\\frac{1}{a^2-u^2} \\to \\tanh^{-1}$', en: 'Equivalent form: $\\tanh^{-1}$ for $1/(a^2-u^2)$' } },
          { targetId: 'usub-log', label: { ar: 'كل حد يتكامل إلى $\\ln|x-r_i|$', en: 'Integrates to $\\ln$' } },
        ],
        skillIds: ['7.4.1'],
      },
      {
        id: 'pf-repeated-lin',
        level: 6,
        code: '6C',
        accent: 'rose',
        shortTitle: { ar: 'خطية مكررة', en: 'Repeated Linear' },
        shortTex: R`\frac{A_1}{x-a} + \dots + \frac{A_k}{(x-a)^k}`,
        title: {
          ar: 'عوامل خطية مكررة $(x-a)^k$',
          en: 'Repeated Linear Factors $(x-a)^k$',
        },
        subtitle: {
          ar: 'اكتب جميع القوى من $1$ إلى $k$: $\\frac{A_1}{x-a} + \\frac{A_2}{(x-a)^2} + \\dots + \\frac{A_k}{(x-a)^k}$',
          en: 'Must include every power from $1$ up to $k$ (watch for hidden repeats after factoring!)',
        },
        whenToUse: {
          ar: 'عندما يحتوي المقام المحلّل قوساً خطياً مرفوعاً لأس $k \\ge 2$ مثل $(x+1)^2$.',
          en: 'Use whenever the factored denominator contains a linear factor raised to $k \\ge 2$.',
        },
        formulas: [
          R`\frac{P(x)}{(x-a)^k} = \frac{A_1}{x-a} + \frac{A_2}{(x-a)^2} + \dots + \frac{A_k}{(x-a)^k}`,
        ],
        pitfall: {
          ar: 'تأكد عند تحليل مثل $x^3 + 2x^2 + x = x(x+1)^2$: وجود $(x+1)^2$ يوجب حدّين للمكرر لا حدّاً واحداً.',
          en: 'Factor completely first ($x(x+1)^2$ has a repeated root), and never omit $(x-a)^2$!',
        },
        relatedLinks: [
          { targetId: 'pf-distinct-lin', label: { ar: 'عوامل خطية متمايزة', en: 'Distinct linear factors' } },
        ],
        skillIds: ['7.4.2'],
      },
      {
        id: 'pf-irred-quad',
        level: 6,
        code: '6D',
        accent: 'rose',
        shortTitle: { ar: 'تربيعي غير قابل للتحليل', en: 'Irreducible Quad' },
        shortTex: R`\frac{Bx + C}{x^2 + bx + c}`,
        title: {
          ar: 'عوامل تربيعية غير قابلة للتحليل $(x^2 + bx + c)$',
          en: 'Irreducible Quadratic Factors',
        },
        subtitle: {
          ar: 'المميّز $b^2 - 4c < 0$ (مثل $x^2+1, x^2+4, x^2+2x+5$) $\\implies$ البسط خطي $Bx+C$',
          en: 'Numerator must be linear $Bx + C$; split into $Bx \\to \\ln$ and $C \\to \\tan^{-1}$',
        },
        whenToUse: {
          ar: 'عندما يضم المقام عبارة تربيعية لا تتحلل في الأعداد الحقيقية ($b^2 - 4c < 0$).',
          en: 'Use when $Q(x)$ has an unfactorable quadratic ($b^2 - 4ac < 0$).',
        },
        formulas: [
          R`\text{Factor } (x^2 + bx + c) \;\text{ gets }\; \frac{Bx + C}{x^2 + bx + c}`,
        ],
        relatedLinks: [
          { targetId: 'usub-quad-split', label: { ar: 'مراجعة تقسيم البسط + إكمال المربع', en: 'Linear Split & Complete Square' } },
          { targetId: 'std-inv-trig', label: { ar: 'الحد الثابت يعطي $\\tan^{-1}$', en: 'Constant term yields $\\tan^{-1}$' } },
        ],
        skillIds: ['7.4.3'],
      },
      {
        id: 'pf-rep-quad',
        level: 6,
        code: '6E',
        accent: 'rose',
        shortTitle: { ar: 'تربيعي مكرر', en: 'Repeated Quad' },
        shortTex: R`\frac{Ax+B}{x^2+a^2} + \frac{Cx+D}{(x^2+a^2)^2}`,
        title: {
          ar: 'عوامل تربيعية غير قابلة للتحليل مكررة $(x^2+a^2)^2$',
          en: 'Repeated Irreducible Quadratic Factors',
        },
        subtitle: {
          ar: 'فكّ إلى $\\frac{Ax+B}{x^2+a^2} + \\frac{Cx+D}{(x^2+a^2)^2}$، ثم عالج المربع بـ Trig Sub',
          en: 'Include power 1 and power 2; integrate $\\frac{1}{(x^2+a^2)^2}$ via $x=a\\tan\\theta$',
        },
        whenToUse: {
          ar: 'عندما يتكرر عامل تربيعي غير قابل للتحليل مثل $(x^2+1)^2$ في المقام.',
          en: 'Use when an irreducible quadratic factor is squared or repeated in the denominator.',
        },
        formulas: [
          R`\frac{P(x)}{(x^2+a^2)^2} = \frac{Ax+B}{x^2+a^2} + \frac{Cx+D}{(x^2+a^2)^2}`,
        ],
        relatedLinks: [
          { targetId: 'trigsub-tan', label: { ar: 'تكامل $\\frac{1}{(x^2+a^2)^2}$ بـ $x=a\\tan\\theta$', en: 'Integrate $1/(x^2+a^2)^2$ via $x=a\\tan\\theta$' } },
        ],
        skillIds: ['7.4.4'],
      },
    ],
  },

  // 7. RATIONALIZING & WEIERSTRASS SUBSTITUTIONS
  {
    id: 'misc-sub',
    level: 7,
    code: '7',
    accent: 'emerald',
    shortTitle: { ar: 'الجذور و Weierstrass', en: 'Rationalizing & Misc' },
    shortTex: R`x^{1/\operatorname{lcm}},\; \sqrt{ax+b},\; \tan(x/2)`,
    title: {
      ar: 'التعويضات الجذرية و Weierstrass (تحويل إلى كسرية)',
      en: 'Rationalizing & Weierstrass Substitutions (7.5)',
    },
    subtitle: {
      ar: 'عندما يحتوي التكامل جذوراً بأسس كسرية مختلفة أو كسراً يحتوي $\\sin x$ و $\\cos x$ في المقام',
      en: 'Different fractional roots $x^{p/q}$, isolated radicals $\\sqrt{ax+b}$, or rational $\\sin x, \\cos x$ denominators',
    },
    whenToUse: {
      ar: 'هذه التقنيات تحوّل التكامل غير الكسري إلى دالة كسرية عادية في $u$ ثم نحلها بالقسمة المطولة أو الكسور الجزئية!',
      en: 'Transforms non-rational integrands into pure rational functions of $u$ ready for long division or partial fractions.',
    },
    formulas: [
      R`u = x^{1/n} \;(n = \operatorname{lcm}), \qquad u = \sqrt{ax+b}, \qquad u = \tan\left(\frac{x}{2}\right)`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'partial-frac', label: { ar: 'بعد التحويل نحل غالباً بالكسور الجزئية', en: 'Outputs usually finish in Branch 6' } },
      { targetId: 'usub-back', label: { ar: 'بديل أحياناً للتعويض العكسي', en: 'Alternative to Back-Sub' } },
    ],
    children: [
      {
        id: 'misc-lcm',
        level: 7,
        code: '7A',
        accent: 'emerald',
        shortTitle: { ar: 'جذور كسرية (LCM)', en: 'Fractional Roots (LCM)' },
        shortTex: R`u = x^{1/\operatorname{lcm}}`,
        title: {
          ar: 'جذور متعددة مختلفة الرتب ($x^{1/2}, x^{1/3}, x^{1/6}$): تعويض المضاعف المشترك LCM',
          en: 'Multiple Fractional Powers: $u = x^{1/\\operatorname{lcm}}$',
        },
        subtitle: {
          ar: 'اجعل $n = \\operatorname{lcm}$ لمقامات الأسس ثم $x = u^n,\\; dx = n u^{n-1}\\,du$',
          en: 'Take LCM of all root indices to wipe out every radical at once',
        },
        whenToUse: {
          ar: 'مثل $\\int \\frac{dx}{x^{1/2} - x^{1/3}}$ أو $\\int \\frac{x^{1/6}}{1 + x^{1/3}}\\,dx$.',
          en: 'Integrands mixing two or more roots of the same base, e.g. $\\sqrt{x}$ and $\\sqrt[3]{x}$.',
        },
        formulas: [
          R`u = x^{1/n} \implies x = u^n, \qquad dx = n u^{n-1}\,du \qquad (n = \text{LCM of denominators})`,
        ],
        relatedLinks: [
          { targetId: 'pf-longdiv', label: { ar: 'ثم قسمة مطولة أو كسور جزئية في $u$', en: 'Then Long Division / Partial Fractions in $u$' } },
        ],
        skillIds: ['7.5.1'],
      },
      {
        id: 'misc-radical',
        level: 7,
        code: '7B',
        accent: 'emerald',
        shortTitle: { ar: 'تعويض الجذر الكامل', en: 'Square Root Sub' },
        shortTex: R`u = \sqrt{ax+b} \implies u^2 = ax+b`,
        title: {
          ar: 'تعويض الجذر الكامل ($u = \\sqrt{ax+b}, \\sqrt{x}, \\sqrt{1+x^2}$)',
          en: 'Rationalizing a Standalone Radical ($u = \\sqrt{ax+b}$ or $\\sqrt{x}$)',
        },
        subtitle: {
          ar: 'ربّع الطرفين لتحصل على $u^2 = ax+b$ بدون جذور، ثم اشتق لإيجاد $dx$',
          en: 'Square both sides to eliminate the root cleanly: $u^2 = ax+b \\implies 2u\\,du = a\\,dx$',
        },
        whenToUse: {
          ar: 'مفيد جداً في $\\int \\frac{x}{\\sqrt{6x+1}}\\,dx$، $\\int e^{\\sqrt{x}}\\,dx$، أو $\\int \\frac{x\\,dx}{(1+x^2)+\\sqrt{1+x^2}}$.',
          en: 'Ideal when one square root blocks direct integration, e.g. $e^{\\sqrt{x}}$ or $x\\,dx/((1+x^2)+\\sqrt{1+x^2})$.',
        },
        formulas: [
          R`u = \sqrt{ax+b} \implies u^2 = ax+b \implies 2u\,du = a\,dx`,
        ],
        relatedLinks: [
          { targetId: 'ibp-prep', label: { ar: 'مع $e^{\\sqrt{x}}$ يؤول إلى IBP', en: 'With $e^{\\sqrt{x}}$, leads to IBP' } },
          { targetId: 'pf-distinct-lin', label: { ar: 'مع $u(u+1)$ يؤول إلى كسور جزئية', en: 'Can lead to Partial Fractions' } },
        ],
        skillIds: ['7.5.2'],
      },
      {
        id: 'misc-weierstrass',
        level: 7,
        code: '7C',
        accent: 'emerald',
        shortTitle: { ar: 'نصف الزاوية tan(x/2)', en: 'Weierstrass tan(x/2)' },
        shortTex: R`u = \tan(x/2),\; dx = \frac{2\,du}{1+u^2}`,
        title: {
          ar: 'تعويض نصف الزاوية Weierstrass ($u = \\tan(x/2)$)',
          en: 'Weierstrass Half-Angle Substitution ($u = \\tan(x/2)$)',
        },
        subtitle: {
          ar: 'لدوال كسرية في $\\sin x$ و $\\cos x$ خاصة $\\frac{1}{a + b\\cos x + c\\sin x}$',
          en: 'Rational functions of $\\sin x$ and $\\cos x$, especially $a + b\\cos x + c\\sin x$ in denominator',
        },
        whenToUse: {
          ar: 'عند وجود جمع أو طرح في المقام مع $\\sin x$ أو $\\cos x$ ولا يمكن فصله أو ضربه بالمرافق بسهولة.',
          en: 'Denominator combines constants and $\\sin x, \\cos x$ linearly so standard trig identities stall.',
        },
        formulas: [
          R`u = \tan\left(\frac{x}{2}\right), \qquad \sin x = \frac{2u}{1+u^2}, \qquad \cos x = \frac{1-u^2}{1+u^2}, \qquad dx = \frac{2\,du}{1+u^2}`,
        ],
        example: {
          integralTex: R`\int \frac{dx}{3 + 5\cos x}`,
          firstStepTex: R`= \int \frac{\frac{2\,du}{1+u^2}}{3 + 5\cdot\frac{1-u^2}{1+u^2}} = \int \frac{2\,du}{8 - 2u^2} = \int \frac{du}{4 - u^2}`,
          note: {
            ar: 'يتحول فوراً إلى كسور جزئية أو $\\frac{1}{2}\\tanh^{-1}(u/2)$!',
            en: 'Immediately simplifies to $\\int du/(4-u^2)$ — solvable by Partial Fractions or $\\tanh^{-1}$!',
          },
        },
        relatedLinks: [
          { targetId: 'pf-distinct-lin', label: { ar: 'بعد التبسيط $\\to$ كسور جزئية', en: 'Finishes via Partial Fractions' } },
          { targetId: 'std-inv-hyp', label: { ar: 'أو $\\tanh^{-1}$ / $\\tan^{-1}$', en: 'Or via $\\tanh^{-1}$ / $\\tan^{-1}$' } },
        ],
        skillIds: ['7.5.3'],
      },
    ],
  },

  // 8. DEFINITE & IMPROPER INTEGRAL GATEKEEPERS
  {
    id: 'definite-special',
    level: 8,
    code: '8',
    accent: 'slate',
    shortTitle: { ar: 'المعتلّ والمحدود والعددي', en: 'Definite & Improper' },
    shortTex: R`\int_a^{\infty},\; \frac{d}{dx}\int,\; S_n,\; \text{MVT}`,
    title: {
      ar: 'بوابات التكامل المحدود والمعتلّ (Improper, FTC, MVT, Numerical)',
      en: 'Definite & Improper Integral Gatekeepers',
    },
    subtitle: {
      ar: 'افحص حدود التكامل $\\int_a^b$ ومشتقة $\\frac{d}{dx}\\int$ قبل أن تبدأ بالبحث عن الدالة الأصلية!',
      en: 'Inspect limits $[a,b]$, discontinuities, and derivative-of-integral requests BEFORE integrating blindly!',
    },
    whenToUse: {
      ar: 'أي تكامل محدود يجب فحصه أولاً: هل أحد الحدين $\\pm\\infty$؟ هل ينعدم المقام عند طرف أو نقطة داخلية؟ هل السؤال يطلب $\\frac{d}{dx}$ أو تقريباً عددياً؟',
      en: 'Check every definite integral first: infinite limit, endpoint or interior vertical asymptote, FTC derivative, MVT, or Simpson/Trapezoidal rule.',
    },
    formulas: [
      R`\int_a^\infty f(x)\,dx = \lim_{t\to\infty}\int_a^t f(x)\,dx, \qquad \frac{d}{dx}\int_{g(x)}^{h(x)} f(t)\,dt = f(h(x))h'(x) - f(g(x))g'(x)`,
    ],
    skillIds: [],
    relatedLinks: [
      { targetId: 'standard', label: { ar: 'بعد استبدال الحدود نطبّق فروع 1–7', en: 'Evaluate inner integral with Branches 1–7' } },
    ],
    children: [
      {
        id: 'imp-type1',
        level: 8,
        code: '8A',
        accent: 'slate',
        shortTitle: { ar: 'معتلّ: حدود لانهائية', en: 'Improper Type I' },
        shortTex: R`\int_a^{\infty} f(x)\,dx = \lim_{t\to\infty}`,
        title: {
          ar: 'تكامل معتل — النوع الأول: حدود لانهائية ($\\pm\\infty$)',
          en: 'Improper Integral Type I: Infinite Limits ($\\pm\\infty$)',
        },
        subtitle: {
          ar: 'استبدل $\\pm\\infty$ بالمتغير $t$ ثم خذ النهاية (واستخدم L\'Hôpital عند $0\\cdot\\infty$ أو $\\infty/\\infty$)',
          en: 'Replace $\\pm\\infty$ with limit variable $t$, integrate via Branches 1–7, then take limit',
        },
        whenToUse: {
          ar: 'متى ما كان الحد السفلي $-\\infty$ أو العلوي $+\\infty$ أو كلاهما (يفصل عند ثابت $c$ مثل $0$).',
          en: 'Use whenever an integration limit is $-\\infty$, $+\\infty$, or both.',
        },
        formulas: [
          R`\int_a^{\infty} f(x)\,dx = \lim_{t \to \infty}\int_a^t f(x)\,dx, \qquad \int_{-\infty}^{\infty} f(x)\,dx = \int_{-\infty}^c f(x)\,dx + \int_c^{\infty} f(x)\,dx`,
        ],
        relatedLinks: [
          { targetId: 'imp-type2', label: { ar: 'النوع الثاني: انقطاع عمودي', en: 'Type II: Vertical Asymptotes' } },
          { targetId: 'ibp-poly-exp-trig', label: { ar: 'شائع جداً: $\\int_0^\\infty x e^{-x}\\,dx$', en: 'Common combo: $xe^{-x}$ via IBP' } },
        ],
        skillIds: ['7.7.1', '6.9.2', '6.9.4'],
      },
      {
        id: 'imp-type2',
        level: 8,
        code: '8B',
        accent: 'slate',
        shortTitle: { ar: 'معتلّ: انقطاع عمودي', en: 'Improper Type II' },
        shortTex: R`\int_a^b = \int_a^c + \int_c^b \;\;(a < c < b)`,
        title: {
          ar: 'تكامل معتل — النوع الثاني: خط تقارب عمودي عند طرف أو داخل الفترة',
          en: 'Improper Integral Type II: Endpoint or Interior Discontinuity',
        },
        subtitle: {
          ar: 'إذا انعدم المقام عند $c \\in (a,b)$ افصل التكامل عند $c$ فوراً — إهمال الانقطاع الداخلي يُفسد الناتج!',
          en: 'Never integrate across an interior asymptote $c \\in (a,b)$ — split at $c$ first!',
        },
        whenToUse: {
          ar: 'عندما يصبح المقام صفراً أو الدالة غير معرفة عند أحد الطرفين أو عند نقطة داخل فترة التكامل.',
          en: 'Use whenever the integrand has a vertical asymptote at $a$, $b$, or an interior point $c \\in (a,b)$.',
        },
        formulas: [
          R`\int_a^b f(x)\,dx = \int_a^c f(x)\,dx + \int_c^b f(x)\,dx \quad (a < c < b), \qquad \text{Both pieces must converge!}`,
        ],
        pitfall: {
          ar: 'تحذير مهم: تكامل مثل $\\int_{-1}^1 \\frac{dx}{x^2}$ يعطي نتيجة خاطئة إذا طبّقت قاعدة القوى مباشرة — الصواب تقسيمه عند $0$ وهو متباعد!',
          en: 'Fatal trap: applying power rule directly to $\\int_{-1}^1 x^{-2}\\,dx$ gives $-2$, which is completely false — it diverges at $x=0$!',
        },
        relatedLinks: [
          { targetId: 'imp-type1', label: { ar: 'النوع الأول: حدود لانهائية', en: 'Type I: Infinite Limits' } },
        ],
        skillIds: ['7.7.2', '7.7.3'],
      },
      {
        id: 'def-ftc-mvt-num',
        level: 8,
        code: '8C',
        accent: 'slate',
        shortTitle: { ar: 'FTC و MVT و سمبسون', en: 'FTC / MVT / Simpson' },
        shortTex: R`\text{FTC},\; f_{\text{avg}},\; T_n,\; S_n`,
        title: {
          ar: 'حالات خاصة للمحدود: مشتقة التكامل FTC، نظرية القيمة المتوسطة MVT، والتقريب العددي',
          en: 'Special Definite Tasks: FTC Derivative, MVT, Trapezoidal & Simpson',
        },
        subtitle: {
          ar: 'لا تُكامل عند طلب $\\frac{d}{dx}\\int_{g(x)}^{h(x)} f(t)\\,dt$، ولا ترفض جذر MVT من $(a,b)$، ولا تنسَ $n$ الزوجي لسمبسون',
          en: 'Do NOT integrate for $\\frac{d}{dx}\\int$; keep $c \\in (a,b)$ for MVT; use even $n$ for Simpson',
        },
        whenToUse: {
          ar: 'عند وجود اشتقاق لتكامل (FTC Part 1) أو طلب القيمة المتوسطة MVT أو تقريب عددي $T_n, S_n$.',
          en: 'Use for derivative-of-integral problems (FTC Part 1), Average Value / Integral MVT, or Trapezoidal / Simpson approximations.',
        },
        formulas: [
          R`\frac{d}{dx}\left[\int_{g(x)}^{h(x)} f(t)\,dt\right] = f(h(x))h'(x) - f(g(x))g'(x), \qquad f_{\text{avg}} = \frac{1}{b-a}\int_a^b f(x)\,dx`,
          R`S_n = \frac{\Delta x}{3}\bigl[f(x_0) + 4f(x_1) + 2f(x_2) + \dots + 4f(x_{n-1}) + f(x_n)\bigr] \quad (n \text{ even})`,
        ],
        relatedLinks: [
          { targetId: 'standard', label: { ar: 'تطبيق جدول التكامل لحساب القيمة المتوسطة', en: 'Standard Integrals inside MVT' } },
        ],
        skillIds: ['4.6.1', '4.6.2', '4.6.3', '4.5.1', '4.5.2', '4.5.3', '4.7.1', '4.7.2'],
      },
    ],
  },
];

export const TREE_ROOT: TreeNode = {
  id: 'root',
  level: 0,
  code: '∫',
  accent: 'teal',
  shortTitle: { ar: 'ابدأ: حلّل التكامل', en: 'Analyze Integral' },
  shortTex: R`\int f(x)\,dx`,
  title: {
    ar: 'ابدأ هنا: حلّل التكامل',
    en: 'Start Here: Analyze the Integral',
  },
  subtitle: {
    ar: 'تدرّج من الفرع 1 (الأبسط) حتى الفرع 8 حسب بنية الدالة وحدودها',
    en: 'Scan branches 1 (simplest) through 8 by integrand structure and limits',
  },
  whenToUse: {
    ar: 'كل مسألة تكامل تبدأ بفحص سريع من الأبسط إلى الأعمق: هل الحدود فيها لانهاية أو انقطاع؟ هل ينطبق الجدول المباشر؟ هل يوجد $u\'$؟ أم نحتاج أجزاء / مثلثية / تعويض مثلثي / كسور جزئية؟',
    en: 'Scan in priority order: check limits/FTC first if definite, then direct table forms, then $u$-substitution, then specialized families (IBP, Trig, Trig Sub, Partial Fractions, Misc).',
  },
  formulas: [
    R`\text{Scan Order: } \mathbf{1}\text{ Standard} \to \mathbf{2}\;u\text{-Sub} \to \mathbf{3}\text{ IBP} \to \mathbf{4}\text{ Trig} \to \mathbf{5}\text{ TrigSub} \to \mathbf{6}\text{ PartialFrac} \to \mathbf{7}\text{ Misc} \to \mathbf{8}\text{ Definite}`,
  ],
  skillIds: [],
  children: INTEGRATION_TREE,
};

export function flattenTreeNodes(nodes: TreeNode[]): TreeNode[] {
  const out: TreeNode[] = [];
  for (const n of nodes) {
    out.push(n);
    if (n.children) {
      out.push(...flattenTreeNodes(n.children));
    }
  }
  return out;
}

export const TREE_NODE_MAP: Record<string, TreeNode> = Object.fromEntries(
  flattenTreeNodes([TREE_ROOT]).map((n) => [n.id, n]),
);

export const NODE_PARENT_MAP: Record<string, string> = (() => {
  const map: Record<string, string> = { root: 'root' };
  const walk = (parent: TreeNode) => {
    for (const child of parent.children ?? []) {
      map[child.id] = parent.id;
      walk(child);
    }
  };
  walk(TREE_ROOT);
  return map;
})();

export function getAncestorChain(nodeId: string): string[] {
  const chain: string[] = [];
  let cur: string | undefined = nodeId;
  const visited = new Set<string>();
  while (cur && !visited.has(cur) && TREE_NODE_MAP[cur]) {
    visited.add(cur);
    chain.unshift(cur);
    if (cur === 'root') break;
    cur = NODE_PARENT_MAP[cur];
  }
  return chain;
}

// =========================================================================
// LOOK-ALIKE COMPARISON MATRICES (Spot the subtle difference!)
// =========================================================================
export const LOOKALIKE_GROUPS: LookalikeGroup[] = [
  {
    id: 'quad-radicals',
    title: {
      ar: 'مجموعة المتشابهات (1): عبارات $a^2 \\pm u^2$ و $x$ في البسط أو المقام',
      en: 'Look-Alike Family 1: Quadratic Forms ($a^2 \\pm x^2$) Under & Without Roots',
    },
    description: {
      ar: 'إشارة واحدة أو قوة $x$ واحدة في البسط أو وجود $x$ خارج الجذر تغيّر طريقة الحل بالكامل!',
      en: 'One sign change, an extra $x$ in the numerator, or an outer $x$ shifts the entire method.',
    },
    rows: [
      {
        integralTex: R`\int \frac{dx}{x^2 + 9}`,
        methodLabel: { ar: 'جدول مباشر: $\\tan^{-1}$', en: 'Direct Table: $\\tan^{-1}$' },
        setupOrResultTex: R`\frac{1}{3}\tan^{-1}\left(\frac{x}{3}\right) + C`,
        nodeId: 'std-inv-trig',
        skillId: '6.7.3',
      },
      {
        integralTex: R`\int \frac{dx}{9 - x^2}`,
        methodLabel: { ar: 'معكوس زائدي أو كسور جزئية', en: 'Direct $\\tanh^{-1}$ or Partial Fractions' },
        setupOrResultTex: R`\frac{1}{3}\tanh^{-1}\left(\frac{x}{3}\right) = \frac{1}{6}\ln\left|\frac{3+x}{3-x}\right|`,
        nodeId: 'std-inv-hyp',
        skillId: '6.8.7',
      },
      {
        integralTex: R`\int \frac{x\,dx}{x^2 + 9}`,
        methodLabel: { ar: 'تعويض مباشر $\\frac{u\'}{u}$ ($\\ln$)', en: 'Direct $u$-Sub ($u\'/u \\to \\ln$)' },
        setupOrResultTex: R`u = x^2+9 \implies \frac{1}{2}\ln(x^2+9)+C`,
        nodeId: 'usub-log',
        skillId: '6.4.1',
      },
      {
        integralTex: R`\int \frac{dx}{\sqrt{9 - x^2}}`,
        methodLabel: { ar: 'جدول مباشر: $\\sin^{-1}$', en: 'Direct Table: $\\sin^{-1}$' },
        setupOrResultTex: R`\sin^{-1}\left(\frac{x}{3}\right) + C`,
        nodeId: 'std-inv-trig',
        skillId: '6.7.2',
      },
      {
        integralTex: R`\int \frac{dx}{\sqrt{x^2 + 9}}`,
        methodLabel: { ar: 'جدول مباشر: $\\sinh^{-1}$', en: 'Direct Table: $\\sinh^{-1}$' },
        setupOrResultTex: R`\sinh^{-1}\left(\frac{x}{3}\right) + C`,
        nodeId: 'std-inv-hyp',
        skillId: '6.8.4',
      },
      {
        integralTex: R`\int \frac{dx}{\sqrt{x^2 - 9}}`,
        methodLabel: { ar: 'جدول مباشر: $\\cosh^{-1}$ (بدون $x$ بالخارج)', en: 'Direct $\\cosh^{-1}$ (no outer $x$)' },
        setupOrResultTex: R`\cosh^{-1}\left(\frac{x}{3}\right) + C`,
        nodeId: 'std-inv-hyp',
        skillId: '6.8.5',
      },
      {
        integralTex: R`\int \frac{dx}{x\sqrt{x^2 - 9}}`,
        methodLabel: { ar: 'جدول مباشر: $\\sec^{-1}$ (بوجود $x$ بالخارج)', en: 'Direct $\\sec^{-1}$ (outer $x$ present)' },
        setupOrResultTex: R`\frac{1}{3}\sec^{-1}\left(\frac{|x|}{3}\right) + C`,
        nodeId: 'std-inv-trig',
        skillId: '6.7.4',
      },
      {
        integralTex: R`\int \frac{x\,dx}{\sqrt{9 - x^2}}`,
        methodLabel: { ar: 'تعويض مباشر $u = 9 - x^2$', en: 'Direct $u$-Sub ($u = 9 - x^2$)' },
        setupOrResultTex: R`u=9-x^2 \implies -\sqrt{9-x^2} + C`,
        nodeId: 'usub-direct',
        skillId: '4.2.1',
      },
      {
        integralTex: R`\int x^3\sqrt{x^2 + 4}\,dx \;\;\text{vs}\;\; \int x^2\sqrt{x^2 + 4}\,dx`,
        methodLabel: { ar: 'فردي $\\to$ عكسي $u=x^2+4$ | زوجي $\\to$ مثلثي', en: 'Odd $x^3 \\to$ Back-Sub | Even $x^2 \\to$ Trig Sub' },
        setupOrResultTex: R`x^3:\; u=x^2+4 \;\;|\;\; x^2:\; x=2\tan\theta`,
        nodeId: 'usub-back',
        skillId: '4.2.2',
      },
    ],
  },
  {
    id: 'exp-log-lookalikes',
    title: {
      ar: 'مجموعة المتشابهات (2): اللوغاريتم والأسية والمعكوس المثلثي',
      en: 'Look-Alike Family 2: Logarithms, Exponentials & Inverse Trig Pairs',
    },
    description: {
      ar: 'التمييز بين ما يُحل بالتعويض المباشر وما يجبرنا على التكامل بالأجزاء (IBP) أو ضرب $\\frac{e^x}{e^x}$.',
      en: 'Distinguishing quick $u$-substitutions from mandatory IBP or $e^x/e^x$ scaling.',
    },
    rows: [
      {
        integralTex: R`\int \frac{\ln x}{x}\,dx`,
        methodLabel: { ar: 'تعويض مباشر $u = \\ln x$', en: 'Direct $u$-Sub ($u = \\ln x$)' },
        setupOrResultTex: R`\frac{1}{2}(\ln x)^2 + C`,
        nodeId: 'usub-direct',
        skillId: '6.4.2',
      },
      {
        integralTex: R`\int x\ln x\,dx`,
        methodLabel: { ar: 'أجزاء IBP ($u = \\ln x, dv = x\\,dx$)', en: 'IBP ($u = \\ln x, dv = x\\,dx$)' },
        setupOrResultTex: R`\frac{x^2}{2}\ln x - \frac{x^2}{4} + C`,
        nodeId: 'ibp-alg-log-inv',
        skillId: '7.1.2',
      },
      {
        integralTex: R`\int x e^{x^2}\,dx`,
        methodLabel: { ar: 'تعويض مباشر $u = x^2$', en: 'Direct $u$-Sub ($u = x^2$)' },
        setupOrResultTex: R`\frac{1}{2}e^{x^2} + C`,
        nodeId: 'usub-direct',
        skillId: '6.3.1',
      },
      {
        integralTex: R`\int x e^x\,dx`,
        methodLabel: { ar: 'أجزاء IBP ($u = x, dv = e^x\\,dx$)', en: 'IBP ($u = x, dv = e^x\\,dx$)' },
        setupOrResultTex: R`x e^x - e^x + C`,
        nodeId: 'ibp-poly-exp-trig',
        skillId: '7.1.4',
      },
      {
        integralTex: R`\int x^3 e^{x^2}\,dx`,
        methodLabel: { ar: 'تعويض تمهيدي $w = x^2$ ثم IBP', en: 'Prep $w=x^2$, then IBP' },
        setupOrResultTex: R`\frac{1}{2}\int w e^w\,dw = \frac{1}{2}(x^2-1)e^{x^2}+C`,
        nodeId: 'ibp-prep',
        skillId: '7.1.6',
      },
      {
        integralTex: R`\int \frac{dx}{e^x + e^{-x}}`,
        methodLabel: { ar: 'اضرب في $\\frac{e^x}{e^x} \\to \\tan^{-1}(e^x)$', en: 'Multiply by $e^x/e^x \\to \\tan^{-1}(e^x)$' },
        setupOrResultTex: R`\int \frac{e^x\,dx}{e^{2x}+1} = \tan^{-1}(e^x) + C`,
        nodeId: 'inv-tan',
        skillId: '6.7.3',
      },
    ],
  },
  {
    id: 'rational-trig-lookalikes',
    title: {
      ar: 'مجموعة المتشابهات (3): الكسرية والمثلثية والزائدية المتقاربة',
      en: 'Look-Alike Family 3: Rational Degrees & Trigonometric Splits',
    },
    description: {
      ar: 'قارن درجات البسط والمقام، وزوايا الدوال المثلثية، أو وجود $\\sec x$ في المقام.',
      en: 'Watch numerator vs denominator degrees, trig power parities, and hidden $1/\\sec(Bx)$ factors.',
    },
    rows: [
      {
        integralTex: R`\int \frac{x}{x^2 - 4}\,dx \;\;\text{vs}\;\; \int \frac{x^2}{x^2 - 4}\,dx`,
        methodLabel: { ar: 'الأول $\\ln$ مباشر | الثاني قسمة مطولة أولاً!', en: '1st: Direct $\\ln$ | 2nd: Long Division first!' },
        setupOrResultTex: R`\frac{1}{2}\ln|x^2-4| \;\;|\;\; \int\left(1+\frac{4}{x^2-4}\right)dx`,
        nodeId: 'pf-longdiv',
        skillId: '7.4.5',
      },
      {
        integralTex: R`\int \frac{2x+5}{x^2+4x+8}\,dx`,
        methodLabel: { ar: 'تقسيم خطي: $(2x+4) + 1 \\to \\ln + \\tan^{-1}$', en: 'Linear Split + Complete Square ($\\ln + \\tan^{-1}$)' },
        setupOrResultTex: R`\ln(x^2+4x+8) + \frac{1}{2}\tan^{-1}\left(\frac{x+2}{2}\right) + C`,
        nodeId: 'usub-quad-split',
        skillId: '6.7.7',
      },
      {
        integralTex: R`\int \sin^2 x\,dx \;\;\text{vs}\;\; \int \sin^3 x\,dx`,
        methodLabel: { ar: 'زوجي: نصف الزاوية | فردي: اسحب $\\sin x\\,dx$', en: 'Even: Half-Angle | Odd: Peel $\\sin x$' },
        setupOrResultTex: R`\frac{1-\cos 2x}{2} \;\;|\;\; (1-\cos^2 x)\sin x`,
        nodeId: 'trig-sincos-even',
        skillId: '7.2.2',
      },
      {
        integralTex: R`\int \tan^2 x\sec^4 x\,dx \;\;\text{vs}\;\; \int \tan^3 x\sec^3 x\,dx`,
        methodLabel: { ar: 'أس $\\sec$ زوجي: $u=\\tan x$ | أس $\\tan$ فردي: $u=\\sec x$', en: 'Even $\\sec$: $u=\\tan x$ | Odd $\\tan$: $u=\\sec x$' },
        setupOrResultTex: R`du=\sec^2x\,dx \;\;|\;\; du=\sec x\tan x\,dx`,
        nodeId: 'trig-tansec-evensec',
        skillId: '7.2.3',
      },
      {
        integralTex: R`\int \cos(2x)\cos(5x)\,dx`,
        methodLabel: { ar: 'زوايا مختلفة: متطابقة ضرب إلى جمع', en: 'Different Angles: Product-to-Sum' },
        setupOrResultTex: R`\frac{1}{2}\int[\cos(3x) + \cos(7x)]\,dx`,
        nodeId: 'trig-prod-sum',
        skillId: '7.2.6',
      },
      {
        integralTex: R`\int \frac{dx}{1 + \sin x + \cos x}`,
        methodLabel: { ar: 'تعويض Weierstrass ($u = \\tan(x/2)$)', en: 'Weierstrass Half-Angle $u = \\tan(x/2)$' },
        setupOrResultTex: R`\int \frac{du}{1 + u} = \ln\left|1+\tan\frac{x}{2}\right| + C`,
        nodeId: 'misc-weierstrass',
        skillId: '7.5.3',
      },
    ],
  },
];

// =========================================================================
// GUIDED INTERACTIVE METHOD FINDER WIZARD
// =========================================================================
export const GUIDED_STEPS: Record<string, GuidedStep> = {
  start: {
    id: 'start',
    question: {
      ar: 'الخطوة 1: انظر إلى شكل المسألة وحدودها — هل هو تكامل غير محدود عادي أم حالة حدودية خاصة؟',
      en: 'Step 1: Inspect the limits & prompt — is it a standard indefinite integral or a special definite/limit problem?',
    },
    subtitle: {
      ar: 'ابدأ دائماً بفحص الحدود والمطلوب قبل البدء بإيجاد الدالة الأصلية.',
      en: 'Always inspect limits and discontinuities before computing antiderivatives.',
    },
    options: [
      {
        label: { ar: 'تكامل غير محدود عادي (أو محدود بلا انقطاع أو $\\infty$)', en: 'Standard indefinite (or regular definite) integral' },
        hintTex: R`\int f(x)\,dx \;\text{ or continuous } \int_a^b f(x)\,dx`,
        nextStepId: 'check-standard',
      },
      {
        label: { ar: 'أحد الحدود $\\pm\\infty$ (نوع أول)', en: 'Limit contains $\\pm\\infty$ (Improper Type I)' },
        hintTex: R`\int_a^{\infty} f(x)\,dx`,
        resultNodeId: 'imp-type1',
      },
      {
        label: { ar: 'المقام ينعدم عند أحد الحدين $a, b$ أو في نقطة $c \\in (a,b)$', en: 'Denominator hits $0$ at an endpoint or inside $(a,b)$' },
        hintTex: R`\int_0^3 \frac{dx}{(x-1)^{2/3}}`,
        resultNodeId: 'imp-type2',
      },
      {
        label: { ar: 'المطلوب $\\frac{d}{dx}\\int_{g(x)}^{h(x)} f(t)\\,dt$ أو MVT أو قاعدة شبه المنحرف/سمبسون', en: 'Asked for $\\frac{d}{dx}\\int$, MVT ($f_{\\text{avg}}$), Trapezoidal, or Simpson' },
        hintTex: R`\frac{d}{dx}\int_1^{x^2} f(t)\,dt`,
        resultNodeId: 'def-ftc-mvt-num',
      },
    ],
  },
  'check-standard': {
    id: 'check-standard',
    question: {
      ar: 'الخطوة 2: هل ينحل التكامل بالتبسيط الجبري المباشر أو يطابق جدول القوانين مباشرة؟',
      en: 'Step 2: Can you solve it immediately by algebraic simplification or a direct table formula?',
    },
    options: [
      {
        label: { ar: 'نعم — يتبسط لفك أقواس أو توزيع بسط على مقام واحد ($x^n$)', en: 'Yes — expands or splits over a single-term denominator ($x^n$)' },
        hintTex: R`\int \frac{x^3 - \sqrt{x}}{x^2}\,dx`,
        resultNodeId: 'std-power',
      },
      {
        label: { ar: 'نعم — دالة أسية/مثلثية/زائدية مباشرة بزاوية خطية', en: 'Yes — direct table Exp / Trig / Hyperbolic form' },
        hintTex: R`\int \left(5^{2x} - \sec^2(3x)\right)\,dx`,
        resultNodeId: 'std-exp-trig-hyp',
      },
      {
        label: { ar: 'نعم — صورة $\\sin^{-1}$, $\\tan^{-1}$, $\\sec^{-1}$ أو $\\sinh^{-1}$, $\\cosh^{-1}$, $\\tanh^{-1}$, $\\operatorname{sech}^{-1}$', en: 'Yes — matches direct inverse trig or inverse hyperbolic table' },
        hintTex: R`\int \frac{dx}{\sqrt{x^2+9}} \;\text{ or }\; \int \frac{dx}{\sqrt{9-x^2}}`,
        nextStepId: 'inverse-pick',
      },
      {
        label: { ar: 'لا — توجد دالة مركبة أو جذور أو جداء دوال أو كسور', en: 'No — requires substitution, parts, trig reduction, or factoring' },
        nextStepId: 'check-usub',
      },
    ],
  },
  'inverse-pick': {
    id: 'inverse-pick',
    question: {
      ar: 'هل الصيغة القياسية للمعكوس مثلثي أم زائدي؟',
      en: 'Which inverse family matches the sign & outer $u$?',
    },
    options: [
      {
        label: { ar: '$\\sqrt{a^2-u^2}$، أو $a^2+u^2$ (بدون جذر)، أو $u\\sqrt{u^2-a^2}$', en: '$\\sqrt{a^2-u^2}$, $a^2+u^2$, or $u\\sqrt{u^2-a^2}$ ($\\sin^{-1}, \\tan^{-1}, \\sec^{-1}$)' },
        resultNodeId: 'std-inv-trig',
      },
      {
        label: { ar: '$\\sqrt{u^2+a^2}$، أو $\\sqrt{u^2-a^2}$ (بلا $u$)، أو $a^2-u^2$، أو $u\\sqrt{a^2-u^2}$', en: '$\\sqrt{u^2+a^2}$, $\\sqrt{u^2-a^2}$, $a^2-u^2$, or $u\\sqrt{a^2-u^2}$ ($\\sinh^{-1}$, $\\cosh^{-1}$, $\\tanh^{-1}$, $\\operatorname{sech}^{-1}$)' },
        resultNodeId: 'std-inv-hyp',
      },
    ],
  },
  'check-usub': {
    id: 'check-usub',
    question: {
      ar: 'الخطوة 3: افحص علاقة التعويض ($u$-Substitution) بأي صورة من صورها:',
      en: 'Step 3: Does a $u$-Substitution structure apply?',
    },
    options: [
      {
        label: { ar: 'دالة داخلية $g(x)$ ومشتقتها $g\'(x)$ مضروبة في $dx$ (بما فيها $\\ln x, \\sin^{-1}x$)', en: 'Inner $g(x)$ with derivative factor $g\'(x)$ present' },
        hintTex: R`\int \frac{\ln x}{x}\,dx`,
        resultNodeId: 'usub-direct',
      },
      {
        label: { ar: 'كسر حيث البسط يساوي مشتقة المقام تماماً ($\\int u\'/u\\,dx$)', en: 'Fraction where numerator equals derivative of denominator ($u\'/u$)' },
        hintTex: R`\int \frac{dx}{x\ln x - x}`,
        resultNodeId: 'usub-log',
      },
      {
        label: { ar: 'تبقّى حد $x^k$ بعد سحب $du$ (مثل $x^3\\sqrt{x^2+4}$ أو $\\frac{x}{(x+2)^3}$)', en: 'Odd leftover $x^k$ factor remains after taking $du$ (Back-Sub)' },
        hintTex: R`\int x^3\sqrt{x^2+4}\,dx`,
        resultNodeId: 'usub-back',
      },
      {
        label: { ar: 'قوى مقنّعة ($x^n, e^{kx}, \\sqrt{x}$) تؤول لصيغ معكوس مثلثي/زائدي', en: 'Disguised $x^n, e^{kx}, \\sqrt{x}$ leading to inverse trig/hyperbolic' },
        hintTex: R`\int \frac{dx}{x\sqrt{x^6-9}} \;\text{ or }\; \int \frac{dx}{e^x+e^{-x}}`,
        resultNodeId: 'std-inv-trig',
      },
      {
        label: { ar: 'مقام تربيعي $x^2+bx+c$ (بسط خطي أو ثابت + إكمال مربع)', en: 'Quadratic $x^2+bx+c$ ($bx\\ne 0$) needing split or complete square' },
        hintTex: R`\int \frac{3x+1}{x^2+2x+5}\,dx`,
        resultNodeId: 'usub-quad-split',
      },
      {
        label: { ar: 'لا ينطبق تعويض $u$ البسيط — انتقل للعائلات المتخصصة', en: 'None of the $u$-subs fit — pick the main specialized family' },
        nextStepId: 'family-pick',
      },
    ],
  },
  'family-pick': {
    id: 'family-pick',
    question: {
      ar: 'الخطوة 4: ما البنية الرئيسية للتكامل؟',
      en: 'Step 4: Which specialized family best describes the integrand?',
    },
    options: [
      {
        label: { ar: 'جداء دالتين مختلفتين (أو $\\ln x$ / معكوس مثلثي منفردة) $\\to$ أجزاء IBP', en: 'Product of unlike families (or single $\\ln$ / inverse trig) $\\to$ IBP' },
        hintTex: R`\int x^2 e^{3x}\,dx, \; \int \ln x\,dx`,
        nextStepId: 'ibp-pick',
      },
      {
        label: { ar: 'قوى مثلثية ($\\sin^m\\cos^n$ أو $\\tan^m\\sec^n$) أو زوايا مختلفة', en: 'Trig powers ($\\sin^m\\cos^n$, $\\tan^m\\sec^n$, $\\sec^3$) or different angles' },
        hintTex: R`\int \tan^3 x\sec^3 x\,dx`,
        nextStepId: 'trig-pick',
      },
      {
        label: { ar: 'جذر تربيعي لتربيعية $\\sqrt{a^2 \\pm u^2}, \\sqrt{u^2-a^2}$ أو $(a^2+u^2)^2$ بلا تعويض $u$', en: 'Quadratic radical $\\sqrt{a^2 \\pm u^2}, \\sqrt{u^2-a^2}$ with no $u$-sub match' },
        hintTex: R`\int \frac{\sqrt{x^2-9}}{x}\,dx`,
        nextStepId: 'trigsub-pick',
      },
      {
        label: { ar: 'دالة كسرية لكثيرات حدود $\\frac{P(x)}{Q(x)}$', en: 'Rational function of polynomials $P(x)/Q(x)$' },
        hintTex: R`\int \frac{x^2}{x^2-x-2}\,dx`,
        nextStepId: 'pf-pick',
      },
      {
        label: { ar: 'جذور كسرية متعددة ($x^{1/2}, x^{1/3}$) أو $\\frac{1}{a+b\\cos x+c\\sin x}$', en: 'Multiple fractional roots $x^{p/q}$ or rational $\\sin x, \\cos x$ denominator' },
        hintTex: R`\int \frac{dx}{x^{1/2}-x^{1/3}} \;\text{ or }\; \int \frac{dx}{3+5\cos x}`,
        nextStepId: 'misc-pick',
      },
    ],
  },
  'ibp-pick': {
    id: 'ibp-pick',
    question: {
      ar: 'أي حالة من التكامل بالأجزاء (IBP) تنطبق؟',
      en: 'Which IBP branch fits best?',
    },
    options: [
      { label: { ar: 'دالة منفردة ($\\ln x, \\tan^{-1}x, \\sinh^{-1}x$) $\\implies dv=dx$', en: 'Standalone $\\ln x$ or inverse trig/hyp ($dv = dx$)' }, resultNodeId: 'ibp-single' },
      { label: { ar: 'قوة $x^p \\times \\ln x$ أو $x\\tan^{-1}x$ ($u=$ اللوغاريتم/العكسية)', en: 'Power $x^p \\times \\ln x$ or $\\tan^{-1} x$' }, resultNodeId: 'ibp-alg-log-inv' },
      { label: { ar: '$x^n \\times e^{ax}$ أو $x^n\\cos(bx)$ (متكرر / جدولي)', en: '$x^n \\times e^{ax}, \\sin(bx), \\cos(bx), \\sec^2 x$' }, resultNodeId: 'ibp-poly-exp-trig' },
      { label: { ar: '$e^{ax}\\sin(bx)$ أو $e^{ax}\\cos(bx)$ أو $\\sec^3 x$ (دوري مرتين)', en: 'Cyclic IBP: $e^{ax}\\sin(bx)$, $e^{ax}\\cos(bx)$, or $\\sec^3 x$' }, resultNodeId: 'ibp-cyclic' },
      { label: { ar: 'يحتاج تعويضاً صغيراً أولاً ($x^5 e^{x^2}$, $e^{\\sqrt{x}}$, $x\\cos^2 x$)', en: 'Needs quick substitution / half-angle prep before IBP' }, resultNodeId: 'ibp-prep' },
    ],
  },
  'trig-pick': {
    id: 'trig-pick',
    question: {
      ar: 'حدد نوع التكامل المثلثي:',
      en: 'Select the matching trig structure:',
    },
    options: [
      { label: { ar: '$\\sin^m\\cos^n$: أس واحد على الأقل فردي موجب', en: '$\\sin^m\\cos^n$ with an odd positive power' }, resultNodeId: 'trig-sincos-odd' },
      { label: { ar: '$\\sin^m\\cos^n$: جميع الأسس زوجية ($\\sin^2 x, \\cos^4 x$)', en: '$\\sin^m\\cos^n$ with even powers only' }, resultNodeId: 'trig-sincos-even' },
      { label: { ar: '$\\tan^m x\\sec^n x$: أس $\\sec x$ زوجي ($n \\ge 2$)', en: '$\\tan^m x\\sec^n x$ with even $\\sec$ power ($n\\ge 2$)' }, resultNodeId: 'trig-tansec-evensec' },
      { label: { ar: '$\\tan^m x\\sec^n x$: أس $\\tan x$ فردي ($m,n \\ge 1$)', en: '$\\tan^m x\\sec^n x$ with odd $\\tan$ power ($m,n\\ge 1$)' }, resultNodeId: 'trig-tansec-oddtan' },
      { label: { ar: '$\\tan^2 x$، $\\sec^3 x$، أو جذور مثلثية ($\\sqrt{1-\\sin^2 x}$)', en: 'Pure $\\tan^2 x$, $\\sec^3 x$, or trig radical simplification' }, resultNodeId: 'trig-pure-tan-sec' },
      { label: { ar: 'زوايا مختلفة مثل $\\cos(4x)\\cos(2x)$', en: 'Different angles ($Ax, Bx$) product-to-sum' }, resultNodeId: 'trig-prod-sum' },
    ],
  },
  'trigsub-pick': {
    id: 'trigsub-pick',
    question: {
      ar: 'أي شكل يطابق العبارة التربيعية تحت الجذر؟',
      en: 'Which quadratic form appears?',
    },
    options: [
      { label: { ar: 'تحتاج إكمال مربع أولاً ($x^2+bx+c$) أو فصل بسط خطي', en: 'Has $bx \\ne 0$ (needs completing the square) or linear numerator' }, resultNodeId: 'trigsub-prep' },
      { label: { ar: '$\\sqrt{a^2 - u^2}$ أو $(a^2 - u^2)^{3/2} \\implies u = a\\sin\\theta$', en: '$\\sqrt{a^2 - u^2}$ or $(a^2 - u^2)^{3/2} \\implies u = a\\sin\\theta$' }, resultNodeId: 'trigsub-sin' },
      { label: { ar: '$\\sqrt{a^2 + u^2}$ أو $(a^2 + u^2)^2 \\implies u = a\\tan\\theta$', en: '$\\sqrt{a^2 + u^2}$ or $(a^2 + u^2)^2 \\implies u = a\\tan\\theta$' }, resultNodeId: 'trigsub-tan' },
      { label: { ar: '$\\sqrt{u^2 - a^2}$ أو $(u^2 - a^2)^{3/2} \\implies u = a\\sec\\theta$', en: '$\\sqrt{u^2 - a^2}$ or $(u^2 - a^2)^{3/2} \\implies u = a\\sec\\theta$' }, resultNodeId: 'trigsub-sec' },
    ],
  },
  'pf-pick': {
    id: 'pf-pick',
    question: {
      ar: 'افحص درجة البسط مقارنة بالمقام ثم نوع العوامل:',
      en: 'Compare degrees first ($\\deg P$ vs $\\deg Q$), then inspect denominator factors:',
    },
    options: [
      { label: { ar: '$\\deg P \\ge \\deg Q$ (حتى لو متساويتين!) $\\implies$ قسمة مطولة أولاً', en: '$\\deg P \\ge \\deg Q$ (including equal degree!) $\\implies$ Long division first' }, resultNodeId: 'pf-longdiv' },
      { label: { ar: '$\\deg P < \\deg Q$ وعوامل خطية متمايزة فقط', en: 'Distinct linear factors $(x-r_1)(x-r_2)\\dots$' }, resultNodeId: 'pf-distinct-lin' },
      { label: { ar: 'يوجد عامل خطي مكرر $(x-a)^k$', en: 'Contains a repeated linear factor $(x-a)^k$' }, resultNodeId: 'pf-repeated-lin' },
      { label: { ar: 'يوجد عامل تربيعي غير قابل للتحليل $(x^2+bx+c)$', en: 'Contains an irreducible quadratic factor $(x^2+bx+c)$' }, resultNodeId: 'pf-irred-quad' },
      { label: { ar: 'يوجد عامل تربيعي غير قابل للتحليل مكرر $(x^2+a^2)^2$', en: 'Contains a repeated irreducible quadratic $(x^2+a^2)^2$' }, resultNodeId: 'pf-rep-quad' },
    ],
  },
  'misc-pick': {
    id: 'misc-pick',
    question: {
      ar: 'أي تعويض خاص يحوّل الدالة إلى كسرية؟',
      en: 'Which rationalizing or half-angle substitution converts the integral?',
    },
    options: [
      { label: { ar: 'أكثر من جذر لنفس المتغير ($x^{1/2}$ و $x^{1/3}$) $\\to u = x^{1/\\text{LCM}}$', en: 'Different fractional powers ($x^{1/2}, x^{1/3}$) $\\to$ LCM substitution' }, resultNodeId: 'misc-lcm' },
      { label: { ar: 'جذر تربيعي منفرد ($\\sqrt{ax+b}, \\sqrt{1+x^2}$) $\\to u =$ الجذر', en: 'Standalone square root ($\\sqrt{ax+b}$) $\\to u =$ radical' }, resultNodeId: 'misc-radical' },
      { label: { ar: 'كسر يحتوي $\\sin x$ أو $\\cos x$ في المقام $\\to u = \\tan(x/2)$', en: 'Denominator $a+b\\cos x+c\\sin x \\to u = \\tan(x/2)$' }, resultNodeId: 'misc-weierstrass' },
    ],
  },
};

// =========================================================================
// "WHAT WOULD YOU DO?" STRATEGY & FORMULA RECOGNITION QUIZ (36 QUESTIONS)
// =========================================================================
export const TREE_QUIZ_QUESTIONS: TreeQuizQuestion[] = [
  // ---- LOOKALIKES (6) ----
  {
    id: 'q-look-1',
    category: 'lookalikes',
    integralTex: R`\int \frac{dx}{\sqrt{x^2 - 16}}`,
    prompt: { ar: 'ما الطريقة المباشرة الأنسب لحل هذا التكامل؟', en: 'What is the cleanest immediate method here?' },
    choices: [
      { id: 'a', text: { ar: 'جدول $\\cosh^{-1}(x/4) + C$ مباشرة', en: 'Direct formula $\\cosh^{-1}(x/4) + C$' } },
      { id: 'b', text: { ar: 'جدول $\\frac{1}{4}\\sec^{-1}(|x|/4) + C$', en: 'Direct formula $\\frac{1}{4}\\sec^{-1}(|x|/4) + C$' } },
      { id: 'c', text: { ar: 'جدول $\\sin^{-1}(x/4) + C$', en: 'Direct formula $\\sin^{-1}(x/4) + C$' } },
      { id: 'd', text: { ar: 'قسمة مطولة ثم كسور جزئية', en: 'Long division + Partial Fractions' } },
    ],
    correctId: 'a',
    hint: { ar: 'لاحظ عدم وجود $x$ خارج الجذر، وأن المتغير $x^2$ يسبق الثابت $16$.', en: 'Notice there is NO $x$ outside the radical, and $x^2$ comes first.' },
    explanation: { ar: '$\\int \\frac{du}{\\sqrt{u^2-a^2}} = \\cosh^{-1}(u/a)+C$؛ بينما تحتاج $\\sec^{-1}$ إلى $x$ خارج الجذر.', en: '$\\int \\frac{du}{\\sqrt{u^2-a^2}} = \\cosh^{-1}(u/a)+C$; $\\sec^{-1}$ requires an extra $u$ outside the square root.' },
    firstStepTex: R`\int \frac{dx}{\sqrt{x^2 - 4^2}} = \cosh^{-1}\left(\frac{x}{4}\right) + C`,
    treePath: { ar: '1 ← 1C-ii (الدوال الزائدية العكسية)', en: '1 → 1C-ii (Direct Inverse Hyperbolic)' },
    nodeId: 'std-inv-hyp',
    skillId: '6.8.5',
  },
  {
    id: 'q-look-2',
    category: 'lookalikes',
    integralTex: R`\int \frac{dx}{x\sqrt{x^2 - 16}}`,
    prompt: { ar: 'وجود $x$ خارج الجذر الآن يغيّر القاعدة إلى:', en: 'Now that $x$ appears outside the radical, what applies?' },
    choices: [
      { id: 'a', text: { ar: '$\\cosh^{-1}(x/4) + C$', en: '$\\cosh^{-1}(x/4) + C$' } },
      { id: 'b', text: { ar: '$\\frac{1}{4}\\sec^{-1}\\left(\\frac{|x|}{4}\\right) + C$', en: '$\\frac{1}{4}\\sec^{-1}\\left(\\frac{|x|}{4}\\right) + C$' } },
      { id: 'c', text: { ar: '$-\\frac{1}{4}\\operatorname{sech}^{-1}(x/4) + C$', en: '$-\\frac{1}{4}\\operatorname{sech}^{-1}(x/4) + C$' } },
      { id: 'd', text: { ar: 'تعويض $u = x^2 - 16$', en: '$u$-Sub with $u = x^2 - 16$' } },
    ],
    correctId: 'b',
    hint: { ar: 'قارن $x\\sqrt{x^2-a^2}$ مع $x\\sqrt{a^2-x^2}$: هنا $x^2$ أولاً.', en: 'Check the order inside the radical: $x^2$ minus $a^2$ with outer $x$.' },
    explanation: { ar: '$\\int \\frac{du}{u\\sqrt{u^2-a^2}} = \\frac{1}{a}\\sec^{-1}(\\frac{|u|}{a}) + C$. أما $\\operatorname{sech}^{-1}$ فترتيبها $u\\sqrt{a^2-u^2}$.', en: '$\\int \\frac{du}{u\\sqrt{u^2-a^2}} = \\frac{1}{a}\\sec^{-1}(\\frac{|u|}{a}) + C$. Note $\\operatorname{sech}^{-1}$ has $a^2 - u^2$ instead.' },
    firstStepTex: R`\int \frac{dx}{x\sqrt{x^2 - 4^2}} = \frac{1}{4}\sec^{-1}\left(\frac{|x|}{4}\right) + C`,
    treePath: { ar: '1 ← 1C-i (الدوال المثلثية العكسية)', en: '1 → 1C-i (Direct Inverse Trig)' },
    nodeId: 'std-inv-trig',
    skillId: '6.7.4',
  },
  {
    id: 'q-look-3',
    category: 'lookalikes',
    integralTex: R`\int x^3\sqrt{x^2 + 4}\,dx`,
    prompt: { ar: 'ما أسرع أول خطوة لهذا التكامل؟', en: 'What is the smartest first move here?' },
    choices: [
      { id: 'a', text: { ar: 'تعويض عكسي $u = x^2+4$ مع $x^2 = u-4$', en: 'Back-Substitution $u = x^2+4$ ($x^2 = u-4$)' } },
      { id: 'b', text: { ar: 'التكامل بالأجزاء $u = x^3$', en: 'IBP with $u = x^3$' } },
      { id: 'c', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
      { id: 'd', text: { ar: 'متطابقة نصف الزاوية', en: 'Half-angle identity' } },
    ],
    correctId: 'a',
    hint: { ar: 'قوة $x$ خارج الجذر فردية ($x^3 = x^2 \\cdot x$).', en: 'The outer power $x^3$ is ODD, leaving one $x\\,dx$ for $du$!' },
    explanation: { ar: 'سحب $x\\,dx = \\frac{du}{2}$ يُبقي $x^2 = u - 4$ فيتحول إلى $\\frac{1}{2}\\int (u-4)\\sqrt{u}\\,du$ بتكامل قوى مباشر (أسرع من التعويض المثلثي $x=2\\tan\\theta$).', en: 'Peeling $x\\,dx = du/2$ leaves $x^2 = u-4$, turning it into a simple power-rule integral in $u$.' },
    firstStepTex: R`u = x^2 + 4 \implies \frac{1}{2}\int (u - 4)u^{1/2}\,du`,
    treePath: { ar: '2 ← 2C (التعويض العكسي Back-Sub)', en: '2 → 2C (Back-Substitution)' },
    nodeId: 'usub-back',
    skillId: '4.2.2',
  },
  {
    id: 'q-look-4',
    category: 'lookalikes',
    integralTex: R`\int \frac{x^2}{x^2 - x - 2}\,dx`,
    prompt: { ar: 'ما أول خطوة واجبة قبل تحليل المقام؟', en: 'What MUST you do first before factoring the denominator?' },
    choices: [
      { id: 'a', text: { ar: 'كتابة $\\frac{A}{x-2} + \\frac{B}{x+1}$ مباشرة', en: 'Write $\\frac{A}{x-2} + \\frac{B}{x+1}$ directly' } },
      { id: 'b', text: { ar: 'القسمة المطولة لكثيرات الحدود أولاً لأن $\\deg P = \\deg Q$', en: 'Polynomial long division first because $\\deg P = \\deg Q$' } },
      { id: 'c', text: { ar: 'تعويض مثلثي $x = \\sec\\theta$', en: 'Trig Sub $x = \\sec\\theta$' } },
      { id: 'd', text: { ar: 'تعويض $u = x^2$', en: '$u$-Sub with $u = x^2$' } },
    ],
    correctId: 'b',
    hint: { ar: 'تساوي درجتي البسط والمقام ($2 = 2$) يجعل الكسر غير فعلي (Improper).', en: 'Equal degrees in numerator and denominator ($2 = 2$) make it an improper rational function.' },
    explanation: { ar: 'تُطبق الكسور الجزئية فقط عندما تكون درجة البسط أصغر تماماً من درجة المقام؛ لذا نقسم أولاً فنحصل على $1 + \\frac{x+2}{(x-2)(x+1)}$.', en: 'Partial fractions require $\\deg P < \\deg Q$. Dividing first gives $1 + \\frac{x+2}{(x-2)(x+1)}$.' },
    firstStepTex: R`\frac{x^2}{x^2 - x - 2} = 1 + \frac{x+2}{(x-2)(x+1)}`,
    treePath: { ar: '6 ← 6A (القسمة المطولة أولاً)', en: '6 → 6A (Long Division Gatekeeper)' },
    nodeId: 'pf-longdiv',
    skillId: '7.4.5',
  },
  {
    id: 'q-look-5',
    category: 'lookalikes',
    integralTex: R`\int \frac{\ln x}{x}\,dx`,
    prompt: { ar: 'احذر الخلط مع $\\int x\\ln x\\,dx$! ما الطريقة الصحيحة هنا؟', en: 'Do not confuse with $\\int x\\ln x\\,dx$! How do you integrate this?' },
    choices: [
      { id: 'a', text: { ar: 'التكامل بالأجزاء مرتين', en: 'IBP twice' } },
      { id: 'b', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
      { id: 'c', text: { ar: 'تعويض مباشر $u = \\ln x$ لأن $\\frac{dx}{x}$ حاضر', en: 'Direct $u$-Sub $u = \\ln x$ since $\\frac{1}{x}\\,dx$ is present' } },
      { id: 'd', text: { ar: 'تعويض Weierstrass', en: 'Weierstrass substitution' } },
    ],
    correctId: 'c',
    hint: { ar: 'مشتقة $\\ln x$ هي $\\frac{1}{x}$ وهي مضروبة في البسط!', en: 'Derivative of $\\ln x$ is $\\frac{1}{x}$, which is sitting right there!' },
    explanation: { ar: 'بالتعويض $u = \\ln x$ نجد $du = \\frac{dx}{x}$، فيتحول إلى $\\int u\\,du = \\frac{(\\ln x)^2}{2} + C$ فوراً دون الحاجة لـ IBP.', en: 'Let $u = \\ln x \\implies du = dx/x$, giving $\\int u\\,du = \\frac{1}{2}(\\ln x)^2 + C$ without needing IBP.' },
    firstStepTex: R`u = \ln x, \quad du = \frac{dx}{x} \implies \int u\,du = \frac{1}{2}(\ln x)^2 + C`,
    treePath: { ar: '2 ← 2A (التعويض المباشر)', en: '2 → 2A (Direct u-Substitution)' },
    nodeId: 'usub-direct',
    skillId: '6.4.2',
  },
  {
    id: 'q-look-6',
    category: 'lookalikes',
    integralTex: R`\int \frac{dx}{e^x + e^{-x}}`,
    prompt: { ar: 'كيف تتصرف عند ظهور $e^x + e^{-x}$ في المقام؟', en: 'What trick turns this denominator into a standard form?' },
    choices: [
      { id: 'a', text: { ar: 'فصل المقام إلى $\\int e^{-x}\\,dx + \\int e^x\\,dx$', en: 'Split fraction into $\\int e^{-x}\\,dx + \\int e^x\\,dx$' } },
      { id: 'b', text: { ar: 'الضرب بسطاً ومقاماً في $e^x$ لتوليد $\\int \\frac{e^x\\,dx}{e^{2x}+1} = \\tan^{-1}(e^x)+C$', en: 'Multiply top & bottom by $e^x$ to get $\\int \\frac{e^x}{e^{2x}+1}\\,dx = \\tan^{-1}(e^x)+C$' } },
      { id: 'c', text: { ar: 'التكامل بالأجزاء $u = e^x$', en: 'IBP with $u = e^x$' } },
      { id: 'd', text: { ar: 'تعويض مثلثي $e^x = \\sin\\theta$', en: 'Trig Sub $e^x = \\sin\\theta$' } },
    ],
    correctId: 'b',
    hint: { ar: 'اضرب البسط والمقام في $e^x$ للتخلص من الأس السالب $e^{-x}$.', en: 'Multiply numerator and denominator by $e^x$ to clear $e^{-x}$.' },
    explanation: { ar: 'الضرب في $\\frac{e^x}{e^x}$ يعطي $\\frac{e^x}{(e^x)^2+1}$ ومع $u = e^x$ يصبح $\\int \\frac{du}{u^2+1} = \\tan^{-1}(e^x)+C$.', en: 'Multiplying by $e^x/e^x$ turns the integrand into $\\frac{e^x}{(e^x)^2+1}$, which matches $\\tan^{-1}(e^x) + C$ with $u = e^x$.' },
    firstStepTex: R`\int \frac{e^x}{e^{2x} + 1}\,dx = \tan^{-1}(e^x) + C`,
    treePath: { ar: '1 ← 1C-ib (معكوس $\\tan^{-1}$ بعد الضرب في $e^x/e^x$)', en: '1 → 1C-ib (Disguised $\\tan^{-1}$ via $e^x/e^x$)' },
    nodeId: 'inv-tan',
    skillId: '6.7.3',
  },

  // ---- STANDARD & u-SUB (6) ----
  {
    id: 'q-std-1',
    category: 'standard_usub',
    integralTex: R`\int \frac{(e^x + 1)^2}{e^x}\,dx`,
    prompt: { ar: 'ما أبسط خطوة أولى لحل هذا التكامل؟', en: 'What is the easiest first step?' },
    choices: [
      { id: 'a', text: { ar: 'فك المربع وتقسيم الحدود على $e^x$ ثم التكامل حداً بحد', en: 'Expand numerator, split over $e^x$, and integrate term-by-term' } },
      { id: 'b', text: { ar: 'الأجزاء $u = (e^x+1)^2$', en: 'IBP with $u = (e^x+1)^2$' } },
      { id: 'c', text: { ar: 'تعويض $u = e^x+1$ فوراً بدون فك', en: '$u$-sub $u=e^x+1$ directly without expanding' } },
      { id: 'd', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
    ],
    correctId: 'a',
    hint: { ar: 'المقام حد واحد هو $e^x$ والبسط مربع سهل الفك.', en: 'The denominator is a single term $e^x$!' },
    explanation: { ar: '$(e^x+1)^2 = e^{2x} + 2e^x + 1$، وبالقسمة على $e^x$ ينتج $\\int (e^x + 2 + e^{-x})\\,dx = e^x + 2x - e^{-x} + C$.', en: 'Expanding $(e^x+1)^2 / e^x = e^x + 2 + e^{-x}$ solves it directly in one line.' },
    firstStepTex: R`= \int \left(e^x + 2 + e^{-x}\right)\,dx = e^x + 2x - e^{-x} + C`,
    treePath: { ar: '1 ← 1A/1B (تبسيط جبري مباشر)', en: '1 → 1A/1B (Direct Algebraic Expansion)' },
    nodeId: 'std-power',
    skillId: '4.1.1',
  },
  {
    id: 'q-std-2',
    category: 'standard_usub',
    integralTex: R`\int \frac{dx}{x\ln x - x}`,
    prompt: { ar: 'ما الخطة المناسبة لهذا التكامل؟', en: 'Which method unlocks this integrand?' },
    choices: [
      { id: 'a', text: { ar: 'إخراج $x$ عامل مشترك ثم تطبيق $\\int \\frac{u\'}{u}\\,dx$ بـ $u = \\ln x - 1$', en: 'Factor $x$ out and apply $\\ln|u|$ with $u = \\ln x - 1$' } },
      { id: 'b', text: { ar: 'الكسور الجزئية مباشرة', en: 'Partial Fractions directly' } },
      { id: 'c', text: { ar: 'التكامل بالأجزاء $u = \\frac{1}{\\ln x}$', en: 'IBP with $u = 1/\\ln x$' } },
      { id: 'd', text: { ar: 'إكمال المربع في المقام', en: 'Complete the square' } },
    ],
    correctId: 'a',
    hint: { ar: 'حلّل المقام: $x\\ln x - x = x(\\ln x - 1)$.', en: 'Factor $x$ from both terms in the denominator!' },
    explanation: { ar: 'بكتابة التكامل كـ $\\int \\frac{1/x}{\\ln x - 1}\\,dx$ تصبح مشتقة المقام هي البسط مباشرة: $\\ln|\\ln x - 1| + C$.', en: 'Factoring gives $\\int \\frac{1/x}{\\ln x - 1}\\,dx$, matching $\\int u\'/u = \\ln|\\ln x - 1| + C$.' },
    firstStepTex: R`\int \frac{1/x}{\ln x - 1}\,dx = \ln|\ln x - 1| + C`,
    treePath: { ar: '2 ← 2B (كسر لوغاريتمي $u\'/u$)', en: '2 → 2B (Logarithmic Quotient)' },
    nodeId: 'usub-log',
    skillId: '6.4.1',
  },
  {
    id: 'q-std-3',
    category: 'standard_usub',
    integralTex: R`\int \frac{dx}{\sqrt{x}(4 + x)}`,
    prompt: { ar: 'كيف تختار التعويض المثالي لإزالة $\\sqrt{x}$ هنا؟', en: 'What substitution converts this cleanly?' },
    choices: [
      { id: 'a', text: { ar: '$u = \\sqrt{x} \\implies \\frac{dx}{\\sqrt{x}} = 2\\,du$ وينتج $\\tan^{-1}(\\sqrt{x}/2)$', en: '$u = \\sqrt{x} \\implies \\frac{dx}{\\sqrt{x}} = 2\\,du$, giving $\\tan^{-1}(\\sqrt{x}/2)$' } },
      { id: 'b', text: { ar: '$u = 4 + x$ مباشرة', en: '$u = 4 + x$ directly' } },
      { id: 'c', text: { ar: 'الأجزاء $u = (4+x)^{-1}$', en: 'IBP with $u = (4+x)^{-1}$' } },
      { id: 'd', text: { ar: '$\\tanh^{-1}(\\sqrt{x}/2)$', en: '$\\tanh^{-1}(\\sqrt{x}/2)$' } },
    ],
    correctId: 'a',
    hint: { ar: 'تذكّر أن مشتقة $\\sqrt{x}$ هي $\\frac{1}{2\\sqrt{x}}$ و$x = u^2$ وجمع $4 + u^2$ يعطي $\\tan^{-1}$.', en: 'The derivative of $\\sqrt{x}$ is $\\frac{1}{2\\sqrt{x}}$, and $4 + x = 2^2 + u^2$.' },
    explanation: { ar: 'بوضع $u = \\sqrt{x}$ يصبح $2\\int \\frac{du}{2^2 + u^2} = 2 \\cdot \\frac{1}{2}\\tan^{-1}(\\frac{\\sqrt{x}}{2}) + C$. (لو كانت الإشارة سالبة $4-x$ لكان الناتج $\\tanh^{-1}$).', en: '$u=\\sqrt{x}$ gives $2\\int \\frac{du}{4+u^2} = \\tan^{-1}(\\frac{\\sqrt{x}}{2}) + C$. (If it were $4-x$, it would give $\\tanh^{-1}$.)' },
    firstStepTex: R`u = \sqrt{x},\; 2\,du = \frac{dx}{\sqrt{x}} \implies \int \frac{2\,du}{4 + u^2} = \tan^{-1}\left(\frac{\sqrt{x}}{2}\right) + C`,
    treePath: { ar: '1 ← 1C-ib (تعويض مقنّع بـ $\\sqrt{x} \\to \\tan^{-1}$)', en: '1 → 1C-ib (Disguised $\\tan^{-1}$ via $\\sqrt{x}$)' },
    nodeId: 'inv-tan',
    skillId: '6.7.3',
  },
  {
    id: 'q-std-4',
    category: 'standard_usub',
    integralTex: R`\int \frac{3x + 5}{x^2 + 2x + 10}\,dx`,
    prompt: { ar: 'كيف تتعامل مع بسط خطي فوق تربيعية غير قابلة للتحليل؟', en: 'How do you handle a linear numerator over an irreducible quadratic?' },
    choices: [
      { id: 'a', text: { ar: 'تحليل المقام إلى $(x+a)(x+b)$ بالكسور الجزئية', en: 'Factor into $(x+a)(x+b)$ via partial fractions' } },
      { id: 'b', text: { ar: 'كتابة $3x+5 = \\frac{3}{2}(2x+2) + 2$ للفصل إلى $\\ln + \\tan^{-1}$ بعد إكمال المربع', en: 'Split $3x+5 = \\frac{3}{2}(2x+2) + 2$ into $\\ln$ + completed-square $\\tan^{-1}$' } },
      { id: 'c', text: { ar: 'الأجزاء $u = 3x+5$', en: 'IBP with $u = 3x+5$' } },
      { id: 'd', text: { ar: 'التعويض $x = \\sqrt{10}\\sin\\theta$', en: 'Trig Sub $x = \\sqrt{10}\\sin\\theta$' } },
    ],
    correctId: 'b',
    hint: { ar: 'مشتقة المقام هي $2x+2$، والمقام يكمل مربعه إلى $(x+1)^2 + 3^2$.', en: 'Denominator derivative is $2x+2$, and completing the square gives $(x+1)^2 + 9$.' },
    explanation: { ar: 'الجزء $\\frac{3}{2}\\int \\frac{2x+2}{x^2+2x+10}\\,dx$ يعطي $\\frac{3}{2}\\ln(x^2+2x+10)$، والجزء الثاني $\\int \\frac{2\\,dx}{(x+1)^2+3^2}$ يعطي $\\frac{2}{3}\\tan^{-1}(\\frac{x+1}{3})$.', en: 'Split into derivative-of-denominator ($\\ln$) plus constant over completed square ($\\tan^{-1}$).' },
    firstStepTex: R`\frac{3}{2}\int \frac{2x+2}{x^2+2x+10}\,dx + 2\int \frac{dx}{(x+1)^2+3^2}`,
    treePath: { ar: '2 ← 2E (فصل البسط الخطي + إكمال المربع)', en: '2 → 2E (Linear Split + Complete Square)' },
    nodeId: 'usub-quad-split',
    skillId: '6.7.7',
  },
  {
    id: 'q-std-5',
    category: 'standard_usub',
    integralTex: R`\int \frac{dx}{\sqrt{5 - 4x - x^2}}`,
    prompt: { ar: 'ما الخطوة الأولى قبل تطبيق صيغة $\\sin^{-1}$؟', en: 'What is the mandatory first step before applying $\\sin^{-1}$?' },
    choices: [
      { id: 'a', text: { ar: 'إخراج السالب وإكمال المربع: $5 - 4x - x^2 = 9 - (x+2)^2$', en: 'Factor $-1$ and complete the square: $9 - (x+2)^2$' } },
      { id: 'b', text: { ar: 'أخذ الجذر حداً بحد', en: 'Split square root term-by-term' } },
      { id: 'c', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
      { id: 'd', text: { ar: 'الأجزاء $dv = dx$', en: 'IBP with $dv = dx$' } },
    ],
    correctId: 'a',
    hint: { ar: 'اجمع وطرح $4$ داخل القوس بعد إخراج السالب: $-(x^2+4x+4)+5+4$.', en: 'Write $5 - (x^2+4x+4) + 4 = 9 - (x+2)^2$.' },
    explanation: { ar: 'بعد إكمال المربع يصبح التكامل $\\int \\frac{dx}{\\sqrt{3^2-(x+2)^2}} = \\sin^{-1}\\left(\\frac{x+2}{3}\\right) + C$.', en: 'Completing the square turns the radical into $\\sqrt{3^2-(x+2)^2}$, yielding $\\sin^{-1}((x+2)/3)+C$.' },
    firstStepTex: R`\int \frac{dx}{\sqrt{9 - (x+2)^2}} = \sin^{-1}\left(\frac{x+2}{3}\right) + C`,
    treePath: { ar: '2 ← 2E (إكمال المربع داخل الجذر)', en: '2 → 2E (Completing the Square $\\to \\sin^{-1}$)' },
    nodeId: 'usub-quad-split',
    skillId: '6.7.5',
  },
  {
    id: 'q-std-6',
    category: 'standard_usub',
    integralTex: R`\int \frac{dx}{x\sqrt{1 - 4(\ln x)^2}}`,
    prompt: { ar: 'أي تعويض يظهر صورة دالة عكسية مباشرة؟', en: 'Which substitution uncovers a direct inverse form?' },
    choices: [
      { id: 'a', text: { ar: '$u = 2\\ln x \\implies du = \\frac{2\\,dx}{x} \\to \\frac{1}{2}\\sin^{-1}(2\\ln x) + C$', en: '$u = 2\\ln x \\implies du = \\frac{2\\,dx}{x} \\to \\frac{1}{2}\\sin^{-1}(2\\ln x)+C$' } },
      { id: 'b', text: { ar: '$u = \\sec x$', en: '$u = \\sec x$' } },
      { id: 'c', text: { ar: 'الناتج $\\sec^{-1}$ بسبب وجود $x$ في المقام', en: 'Yields $\\sec^{-1}$ because $x$ is outside the root' } },
      { id: 'd', text: { ar: 'الأجزاء $u = \\ln x$', en: 'IBP with $u = \\ln x$' } },
    ],
    correctId: 'a',
    hint: { ar: '$\\frac{dx}{x}$ في الخارج ليس $u$ بل هو جزء من $du = d(\\ln x)$!', en: 'The $1/x$ outside is NOT $u$ — it IS the $du$ of $\\ln x$!' },
    explanation: { ar: 'عند وضع $u = 2\\ln x$ يذهب $\\frac{dx}{x}$ تماماً داخل $\\frac{du}{2}$ ولا يبقى شيء خارج الجذر، فنحصل على $\\frac{1}{2}\\int \\frac{du}{\\sqrt{1-u^2}} = \\frac{1}{2}\\sin^{-1}(2\\ln x)+C$.', en: 'With $u = 2\\ln x$, the outer $dx/x$ is absorbed into $du/2$, leaving $\\int du/\\sqrt{1-u^2} = \\sin^{-1}u$.' },
    firstStepTex: R`u = 2\ln x,\; \frac{dx}{x} = \frac{du}{2} \implies \frac{1}{2}\int \frac{du}{\sqrt{1-u^2}}`,
    treePath: { ar: '1 ← 1C-i + 2A (تعويض $\\ln x$ داخل $\\sin^{-1}$)', en: '1 → 1C-i + 2A ($\\ln x$ inside $\\sin^{-1}$)' },
    nodeId: 'std-inv-trig',
    skillId: '6.7.2',
  },

  // ---- IBP (6) ----
  {
    id: 'q-ibp-1',
    category: 'ibp',
    integralTex: R`\int x^2 \ln x\,dx`,
    prompt: { ar: 'وفق قاعدة LIATE، ماذا تختار لـ $u$ وماذا لـ $dv$؟', en: 'By LIATE, what must $u$ and $dv$ be?' },
    choices: [
      { id: 'a', text: { ar: '$u = x^2,\\; dv = \\ln x\\,dx$', en: '$u = x^2,\\; dv = \\ln x\\,dx$' } },
      { id: 'b', text: { ar: '$u = \\ln x,\\; dv = x^2\\,dx$', en: '$u = \\ln x,\\; dv = x^2\\,dx$' } },
      { id: 'c', text: { ar: 'تعويض مباشر $u = x^2$', en: 'Direct $u$-Sub $u = x^2$' } },
      { id: 'd', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
    ],
    correctId: 'b',
    hint: { ar: 'حرف $\\mathbf{L}$ (Logarithmic) يسبق دائماً $\\mathbf{A}$ (Algebraic).', en: 'In LIATE, Log ($\\mathbf{L}$) always beats Algebraic ($\\mathbf{A}$).' },
    explanation: { ar: 'باختيار $u = \\ln x$ يختفي اللوغاريتم بالاشتقاق ($du = \\frac{dx}{x}$)، ويتكامل $dv = x^2\\,dx$ إلى $\\frac{x^3}{3}$.', en: 'Differentiating $u = \\ln x$ removes the log ($du = dx/x$), leaving a simple power integral $\\int \\frac{x^2}{3}\\,dx$.' },
    firstStepTex: R`u = \ln x,\; dv = x^2\,dx \implies \frac{x^3}{3}\ln x - \int \frac{x^2}{3}\,dx`,
    treePath: { ar: '3 ← 3B (جبرية $\\times$ لوغاريتم)', en: '3 → 3B (Algebraic $\\times$ Log)' },
    nodeId: 'ibp-alg-log-inv',
    skillId: '7.1.2',
  },
  {
    id: 'q-ibp-2',
    category: 'ibp',
    integralTex: R`\int \sinh^{-1} x\,dx`,
    prompt: { ar: 'لا توجد دالة أخرى مضروبة فيها — كيف تكاملها؟', en: 'It is a standalone inverse hyperbolic function — how do you start?' },
    choices: [
      { id: 'a', text: { ar: 'أجزاء IBP: $u = \\sinh^{-1} x,\\; dv = dx \\implies v = x$', en: 'IBP: $u = \\sinh^{-1} x,\\; dv = dx \\implies v = x$' } },
      { id: 'b', text: { ar: 'الضرب بـ $\\cosh x$', en: 'Multiply by $\\cosh x$' } },
      { id: 'c', text: { ar: 'تعويض $u = x^2+1$ مباشرة', en: 'Direct $u$-Sub $u = x^2+1$' } },
      { id: 'd', text: { ar: 'الناتج $\\frac{1}{\\sqrt{x^2+1}}$', en: 'Integral equals $1/\\sqrt{x^2+1}$ directly' } },
    ],
    correctId: 'a',
    hint: { ar: 'أي دالة $\\ln$ أو عكسية منفردة نعتبر معاملها $1\\,dx = dv$.', en: 'Treat any standalone $\\ln$ or inverse trig/hyp as $f(x)\\cdot 1\\,dx$.' },
    explanation: { ar: '$u = \\sinh^{-1} x \\implies du = \\frac{dx}{\\sqrt{x^2+1}}$, وبعدها $\\int \\frac{x\\,dx}{\\sqrt{x^2+1}}$ تُحل بتعويض $w = x^2+1$ لتعطي $x\\sinh^{-1}x - \\sqrt{x^2+1}+C$.', en: 'Setting $u = \\sinh^{-1}x,\\; dv = dx$ yields $x\\sinh^{-1}x - \\int \\frac{x}{\\sqrt{x^2+1}}\\,dx = x\\sinh^{-1}x - \\sqrt{x^2+1}+C$.' },
    firstStepTex: R`u = \sinh^{-1}x,\; dv = dx \implies x\sinh^{-1}x - \int \frac{x}{\sqrt{x^2+1}}\,dx`,
    treePath: { ar: '3 ← 3A (أجزاء للدالة المنفردة)', en: '3 → 3A (Single-Function IBP)' },
    nodeId: 'ibp-single',
    skillId: '7.1.1',
  },
  {
    id: 'q-ibp-3',
    category: 'ibp',
    integralTex: R`\int e^{2x}\cos(3x)\,dx`,
    prompt: { ar: 'ما استراتيجية الحل الصحيحة لهذا الجداء؟', en: 'What is the required strategy for this product?' },
    choices: [
      { id: 'a', text: { ar: 'أجزاء مرة واحدة ثم تعويض', en: 'One IBP step then $u$-sub' } },
      { id: 'b', text: { ar: 'أجزاء دوري (مرتين بنفس اختيار نوع $u$) ثم نقل $-kI$ للطرف الأيسر', en: 'Cyclic IBP twice keeping $u$ consistent, then solve for $I$' } },
      { id: 'c', text: { ar: 'متطابقة ضرب إلى جمع', en: 'Product-to-Sum identity' } },
      { id: 'd', text: { ar: 'تعويض $u = 2x$', en: '$u$-Sub $u = 2x$' } },
    ],
    correctId: 'b',
    hint: { ar: 'كلا $e^{2x}$ و $\\cos(3x)$ يدوران ولا ينتهيان بالصفر.', en: 'Neither $e^{2x}$ nor $\\cos(3x)$ terminates under repeated differentiation.' },
    explanation: { ar: 'بتطبيق IBP مرتين (مثلاً $u=\\cos 3x$ في الأولى و $u=\\sin 3x$ في الثانية) يعود التكامل الأصلي $I$ بمعامل $-\\frac{9}{4}I$ فننقله ونحل لـ $I$.', en: 'Two IBP passes holding the $u$-type fixed return the original integral $I$ so you solve $(1+k)I = \\text{terms}$.' },
    firstStepTex: R`I = \frac{1}{2}e^{2x}\cos(3x) + \frac{3}{4}e^{2x}\sin(3x) - \frac{9}{4}I \implies \frac{13}{4}I = \dots`,
    treePath: { ar: '3 ← 3D (الأجزاء الدوري Cyclic IBP)', en: '3 → 3D (Cyclic IBP)' },
    nodeId: 'ibp-cyclic',
    skillId: '7.1.5',
  },
  {
    id: 'q-ibp-4',
    category: 'ibp',
    integralTex: R`\int x^5 e^{x^2}\,dx`,
    prompt: { ar: 'ما الأول خطوة لتبسيط هذا التكامل؟', en: 'What is the best opening move?' },
    choices: [
      { id: 'a', text: { ar: 'تطبيق الأجزاء 5 مرات مباشرة على $x^5$', en: 'Apply IBP 5 times directly on $x^5$' } },
      { id: 'b', text: { ar: 'تعويض تمهيدي $w = x^2$ لتحويله إلى $\\frac{1}{2}\\int w^2 e^w\\,dw$ ثم أجزاء مرتين', en: 'Prep substitution $w = x^2$ to get $\\frac{1}{2}\\int w^2 e^w\\,dw$, then tabular IBP' } },
      { id: 'c', text: { ar: 'التعويض المثلثي $x = \\tan\\theta$', en: 'Trig Sub $x = \\tan\\theta$' } },
      { id: 'd', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
    ],
    correctId: 'b',
    hint: { ar: 'لا تستطيع مكاملة $e^{x^2}\\,dx$ منفردة — اسحب $x\\,dx$ لها مع $w = x^2$.', en: '$e^{x^2}$ has no elementary antiderivative on its own; use one $x$ for $d(x^2)$!' },
    explanation: { ar: 'نفك $x^5 = x^4 \\cdot x = (x^2)^2 \\cdot x$؛ وبوضع $w = x^2$ ($dw = 2x\\,dx$) يصبح $\\frac{1}{2}\\int w^2 e^w\\,dw$ الذي ينتهي بأجزاء مرتين.', en: 'Split $x^5 = (x^2)^2 \\cdot x$. With $w=x^2$, it simplifies cleanly to $\\frac{1}{2}\\int w^2 e^w\\,dw$.' },
    firstStepTex: R`w = x^2,\; dw = 2x\,dx \implies \frac{1}{2}\int w^2 e^w\,dw`,
    treePath: { ar: '3 ← 3E (تعويض تمهيدي يسبق الأجزاء)', en: '3 → 3E (Prep Sub Before IBP)' },
    nodeId: 'ibp-prep',
    skillId: '7.1.6',
  },
  {
    id: 'q-ibp-5',
    category: 'ibp',
    integralTex: R`\int x\tan^{-1} x\,dx`,
    prompt: { ar: 'ما خطوات الحل القياسية؟', en: 'How does this integrate cleanly?' },
    choices: [
      { id: 'a', text: { ar: '$u = \\tan^{-1}x, dv = x\\,dx$ ثم تبسيط $\\frac{x^2}{1+x^2} = 1 - \\frac{1}{1+x^2}$', en: '$u = \\tan^{-1}x, dv = x\\,dx$, then split $\\frac{x^2}{1+x^2} = 1 - \\frac{1}{1+x^2}$' } },
      { id: 'b', text: { ar: '$u = x, dv = \\tan^{-1}x\\,dx$', en: '$u = x, dv = \\tan^{-1}x\\,dx$' } },
      { id: 'c', text: { ar: 'تعويض $u = 1+x^2$', en: 'Direct $u$-sub $u = 1+x^2$' } },
      { id: 'd', text: { ar: 'تعويض $u = \\tan(x/2)$', en: 'Weierstrass $u = \\tan(x/2)$' } },
    ],
    correctId: 'a',
    hint: { ar: 'I تسبق A في LIATE، وبعدها كسر درجته متساوية في البسط والمقام.', en: 'I beats A in LIATE; afterward you get $\\int \\frac{x^2}{1+x^2}\\,dx$.' },
    explanation: { ar: 'يظهر التكامل $\\frac{1}{2}\\int \\frac{x^2}{1+x^2}\\,dx$ ونبسطه بإضافة وطرح $1$ في البسط لنحصل على $x - \\tan^{-1}x$.', en: 'Adding and subtracting $1$ in $\\frac{x^2}{1+x^2} = \\frac{x^2+1-1}{1+x^2} = 1 - \\frac{1}{1+x^2}$ finishes in one step.' },
    firstStepTex: R`\frac{x^2}{2}\tan^{-1} x - \frac{1}{2}\int \left(1 - \frac{1}{1+x^2}\right)\,dx`,
    treePath: { ar: '3 ← 3B (جبرية $\\times$ معكوس مثلثي)', en: '3 → 3B (Algebraic $\\times$ Inverse Trig)' },
    nodeId: 'ibp-alg-log-inv',
    skillId: '7.1.3',
  },
  {
    id: 'q-ibp-6',
    category: 'ibp',
    integralTex: R`\int e^{\sqrt{x}}\,dx`,
    prompt: { ar: 'ما أنسب خطوة للانطلاق؟', en: 'What is the right opening move?' },
    choices: [
      { id: 'a', text: { ar: 'الناتج $e^{\\sqrt{x}}\\cdot 2\\sqrt{x}$ مباشرة', en: 'Integrates directly to $2\\sqrt{x}e^{\\sqrt{x}}$' } },
      { id: 'b', text: { ar: 'تعويض الجذر $u = \\sqrt{x} \\implies dx = 2u\\,du$ ثم أجزاء $\\int 2u e^u\\,du$', en: 'Rationalizing $u = \\sqrt{x}$ ($dx=2u\\,du$), then IBP on $\\int 2u e^u\\,du$' } },
      { id: 'c', text: { ar: 'الأجزاء مرتين بدلالة $x$', en: 'Repeated IBP directly in $x$' } },
      { id: 'd', text: { ar: 'التعويض المثلثي', en: 'Trigonometric Substitution' } },
    ],
    correctId: 'b',
    hint: { ar: 'تخلص من $\\sqrt{x}$ أولاً بتعويض $u = \\sqrt{x} \\implies x = u^2$.', en: 'Clear the radical with $u = \\sqrt{x}$ so $dx = 2u\\,du$.' },
    explanation: { ar: 'بالتعويض $u = \\sqrt{x}$ يصبح $\\int 2u e^u\\,du$ ثم نطبّق IBP ($2(u-1)e^u = 2(\\sqrt{x}-1)e^{\\sqrt{x}}+C$).', en: '$u = \\sqrt{x}$ eliminates the square root and converts it cleanly to standard IBP $\\int 2u e^u\\,du$.' },
    firstStepTex: R`u = \sqrt{x} \implies x = u^2,\; dx = 2u\,du \implies 2\int u e^u\,du`,
    treePath: { ar: '7 ← 7B + 3E (تعويض جذر ثم IBP)', en: '7 → 7B + 3E (Radical Sub → IBP)' },
    nodeId: 'misc-radical',
    skillId: '7.5.2',
  },

  // ---- TRIG & TRIG SUB (6) ----
  {
    id: 'q-trig-1',
    category: 'trig',
    integralTex: R`\int \tan^4 x \sec^4 x\,dx`,
    prompt: { ar: 'كيف تختار $u$ وماذا تدّخر لـ $du$؟', en: 'Which substitution & identity pair applies?' },
    choices: [
      { id: 'a', text: { ar: '$u = \\sec x$ مع سحب $\\sec x\\tan x\\,dx$', en: '$u = \\sec x$, saving $\\sec x\\tan x\\,dx$' } },
      { id: 'b', text: { ar: '$u = \\tan x$ مع حفظ $\\sec^2 x\\,dx$ وتحويل الباقي بـ $\\sec^2 x = 1+\\tan^2 x$', en: '$u = \\tan x$, saving $\\sec^2 x\\,dx$ and rewriting remaining $\\sec^2 x = 1+\\tan^2 x$' } },
      { id: 'c', text: { ar: 'متطابقة نصف الزاوية', en: 'Half-angle identity' } },
      { id: 'd', text: { ar: 'تعويض Weierstrass', en: 'Weierstrass substitution' } },
    ],
    correctId: 'b',
    hint: { ar: 'أس $\\sec x$ زوجي موجب ($4$) وأس $\\tan x$ زوجي أيضاً.', en: 'The power of $\\sec x$ is even ($4\\ge 2$) while $\\tan x$ is even.' },
    explanation: { ar: 'عندما يكون أس $\\sec$ زوجياً، نحفظ $\\sec^2 x\\,dx = du$ لـ $u = \\tan x$، ونكتب $\\int \\tan^4 x(1+\\tan^2 x)\\sec^2 x\\,dx$.', en: 'Even $\\sec^4 x$ lets us peel $\\sec^2 x\\,dx$ for $u = \\tan x$ and convert the other $\\sec^2 x$ to $1+\\tan^2 x$.' },
    firstStepTex: R`= \int \tan^4 x(1 + \tan^2 x)\sec^2 x\,dx \quad (u = \tan x)`,
    treePath: { ar: '4 ← 4C (أس sec زوجي)', en: '4 → 4C (Even sec Power)' },
    nodeId: 'trig-tansec-evensec',
    skillId: '7.2.3',
  },
  {
    id: 'q-trig-2',
    category: 'trig',
    integralTex: R`\int \tan^3 x \sec^3 x\,dx`,
    prompt: { ar: 'هنا أس $\\sec$ فردي وأس $\\tan$ فردي — ماذا تختار؟', en: 'Now $\\sec$ is odd and $\\tan$ is odd — what is the move?' },
    choices: [
      { id: 'a', text: { ar: '$u = \\sec x$ مع سحب $\\sec x\\tan x\\,dx$ وتحويل $\\tan^2 x = \\sec^2 x - 1$', en: '$u = \\sec x$, saving $\\sec x\\tan x\\,dx$ and using $\\tan^2 x = \\sec^2 x - 1$' } },
      { id: 'b', text: { ar: '$u = \\tan x$ مع حفظ $\\sec^2 x\\,dx$', en: '$u = \\tan x$, saving $\\sec^2 x\\,dx$' } },
      { id: 'c', text: { ar: 'نصف الزاوية', en: 'Half-angle identity' } },
      { id: 'd', text: { ar: 'ضرب إلى جمع', en: 'Product-to-Sum' } },
    ],
    correctId: 'a',
    hint: { ar: 'أس $\\tan x$ فردي موجب ($3$) وبه $\\sec x$ متوفرة للسحب.', en: 'An odd power of $\\tan x$ paired with $\\sec x$ points straight to $u = \\sec x$.' },
    explanation: { ar: 'اسحب $\\sec x\\tan x\\,dx$ فيتبقى $\\tan^2 x\\sec^2 x = (\\sec^2 x - 1)\\sec^2 x$، وبوضع $u = \\sec x$ نحصل على $\\int (u^2 - 1)u^2\\,du$.', en: 'Peeling $\\sec x\\tan x\\,dx$ leaves $\\tan^2 x\\sec^2 x = (\\sec^2 x - 1)\\sec^2 x$, easy with $u=\\sec x$.' },
    firstStepTex: R`= \int (\sec^2 x - 1)\sec^2 x\,(\sec x\tan x\,dx) \quad (u = \sec x)`,
    treePath: { ar: '4 ← 4D (أس tan فردي)', en: '4 → 4D (Odd tan Power)' },
    nodeId: 'trig-tansec-oddtan',
    skillId: '7.2.4',
  },
  {
    id: 'q-trig-3',
    category: 'trig',
    integralTex: R`\int \frac{\cos(2x)}{\sec(5x)}\,dx`,
    prompt: { ar: 'بعد إعادة كتابة $\\frac{1}{\\sec 5x} = \\cos 5x$، ماذا تستخدم؟', en: 'Rewriting $1/\\sec(5x) = \\cos(5x)$, which rule applies?' },
    choices: [
      { id: 'a', text: { ar: 'متطابقة $\\sin^2 + \\cos^2 = 1$', en: 'Pythagorean identity' } },
      { id: 'b', text: { ar: 'متطابقة تحويل الضرب إلى جمع لأن الزاويتين $2x, 5x$ مختلفتان', en: 'Product-to-Sum identity because angles $2x$ and $5x$ differ' } },
      { id: 'c', text: { ar: 'الأجزاء الدوري', en: 'Cyclic IBP' } },
      { id: 'd', text: { ar: 'تعويض $u = \\cos(2x)$', en: '$u$-Sub $u = \\cos(2x)$' } },
    ],
    correctId: 'b',
    hint: { ar: 'لاحظ أن $\\cos(2x)\\cos(5x)$ فيها زاويتان مختلفتان ($2x \\ne 5x$).', en: 'Different frequency multipliers $2x$ and $5x$ cannot combine without Product-to-Sum.' },
    explanation: { ar: 'نطبّق $\\cos A\\cos B = \\frac{1}{2}[\\cos(A-B) + \\cos(A+B)]$ لنحولها إلى $\\frac{1}{2}\\int (\\cos 3x + \\cos 7x)\\,dx$.', en: 'Apply $\\cos A\\cos B = \\frac{1}{2}[\\cos(A-B)+\\cos(A+B)]$ to get $\\frac{1}{2}\\int (\\cos 3x + \\cos 7x)\\,dx$.' },
    firstStepTex: R`\int \cos(2x)\cos(5x)\,dx = \frac{1}{2}\int \bigl[\cos(3x) + \cos(7x)\bigr]\,dx`,
    treePath: { ar: '4 ← 4F (ضرب إلى جمع — زوايا مختلفة)', en: '4 → 4F (Product-to-Sum)' },
    nodeId: 'trig-prod-sum',
    skillId: '7.2.6',
  },
  {
    id: 'q-trig-4',
    category: 'trig',
    integralTex: R`\int \sin^2(3x)\cos^2(3x)\,dx`,
    prompt: { ar: 'جميع الأسس زوجية هنا — ما الخطة الأسرع؟', en: 'Both powers are even — what reduces this cleanly?' },
    choices: [
      { id: 'a', text: { ar: 'سحب $\\sin(3x)\\,dx$ وجعل $u=\\cos(3x)$', en: 'Peel $\\sin(3x)\\,dx$ and set $u = \\cos(3x)$' } },
      { id: 'b', text: { ar: 'متطابقة نصف الزاوية / مضاعفة الزاوية: $\\sin(3x)\\cos(3x)=\\frac{1}{2}\\sin(6x)$ ثم $\\frac{1-\\cos(12x)}{8}$', en: 'Double/Half-Angle reduction via $\\sin(3x)\\cos(3x)=\\frac{1}{2}\\sin(6x)$' } },
      { id: 'c', text: { ar: 'تعويض مثلثي $u = 3x$', en: 'Trig Sub' } },
      { id: 'd', text: { ar: 'الأجزاء مرتين', en: 'IBP twice' } },
    ],
    correctId: 'b',
    hint: { ar: 'لا يوجد أس فردي؛ استخدم متطابقات خفض الأسس المثلثية.', en: 'With only even powers, use half-angle / double-angle identities.' },
    explanation: { ar: 'باستخدام $\\sin^2 u\\cos^2 u = \\frac{1}{4}\\sin^2(2u) = \\frac{1}{8}(1 - \\cos(4u))$ وهنا $u = 3x$ فنصل مباشرة لـ $\\frac{1}{8}(1 - \\cos(12x))$.', en: 'Using $\\sin(3x)\\cos(3x) = \\frac{1}{2}\\sin(6x)$ and $\\sin^2(6x) = \\frac{1-\\cos(12x)}{2}$ reduces it directly to $\\frac{1}{8}\\int (1-\\cos 12x)\\,dx$.' },
    firstStepTex: R`= \frac{1}{4}\int \sin^2(6x)\,dx = \frac{1}{8}\int \bigl(1 - \cos(12x)\bigr)\,dx`,
    treePath: { ar: '4 ← 4B (أسس زوجية — نصف الزاوية)', en: '4 → 4B (Even Powers / Half-Angle)' },
    nodeId: 'trig-sincos-even',
    skillId: '7.2.2',
  },
  {
    id: 'q-trig-5',
    category: 'trig',
    integralTex: R`\int \frac{dx}{x^2\sqrt{4x^2 + 9}}`,
    prompt: { ar: 'ما التعويض المثلثي الدقيق هنا (انتبه لمعامل $4x^2$)?', en: 'Which exact trig substitution matches $4x^2 + 9$?' },
    choices: [
      { id: 'a', text: { ar: '$2x = 3\\tan\\theta \\implies x = \\frac{3}{2}\\tan\\theta$', en: '$2x = 3\\tan\\theta \\implies x = \\frac{3}{2}\\tan\\theta$' } },
      { id: 'b', text: { ar: '$x = 3\\tan\\theta$', en: '$x = 3\\tan\\theta$' } },
      { id: 'c', text: { ar: '$2x = 3\\sin\\theta$', en: '$2x = 3\\sin\\theta$' } },
      { id: 'd', text: { ar: '$2x = 3\\sec\\theta$', en: '$2x = 3\\sec\\theta$' } },
    ],
    correctId: 'a',
    hint: { ar: 'اكتب $4x^2 + 9 = (2x)^2 + 3^2$. أي صيغة تقابل $\\sqrt{u^2 + a^2}$؟', en: 'Rewrite $4x^2 + 9 = (2x)^2 + 3^2$. Which trig sub targets $u^2 + a^2$?' },
    explanation: { ar: 'بأخذ $u = 2x$ و $a = 3$ نضع $2x = 3\\tan\\theta$ فيصبح الجذر $3\\sec\\theta$ و $dx = \\frac{3}{2}\\sec^2\\theta\\,d\\theta$.', en: 'Set $u=2x = 3\\tan\\theta$ so $\\sqrt{4x^2+9} = 3\\sec\\theta$, which simplifies cleanly into $\\frac{\\cos\\theta}{\\sin^2\\theta}\\,d\\theta$.' },
    firstStepTex: R`2x = 3\tan\theta,\; dx = \frac{3}{2}\sec^2\theta\,d\theta,\; \sqrt{4x^2+9} = 3\sec\theta`,
    treePath: { ar: '5 ← 5C (تعويض مثلثي $u = a\\tan\\theta$)', en: '5 → 5C (Trig Sub $u = a\\tan\\theta$)' },
    nodeId: 'trigsub-tan',
    skillId: '7.3.2',
  },
  {
    id: 'q-trig-6',
    category: 'trig',
    integralTex: R`\int \frac{\sqrt{x^2 - 1}}{x^4}\,dx`,
    prompt: { ar: 'ما التعويض المثلثي الأنسب هنا؟', en: 'What substitution unlocks $\\sqrt{x^2 - 1}$ here?' },
    choices: [
      { id: 'a', text: { ar: '$x = \\sin\\theta$', en: '$x = \\sin\\theta$' } },
      { id: 'b', text: { ar: '$x = \\tan\\theta$', en: '$x = \\tan\\theta$' } },
      { id: 'c', text: { ar: '$x = \\sec\\theta$ بحيث $\\sqrt{x^2-1} = \\tan\\theta$', en: '$x = \\sec\\theta$ giving $\\sqrt{x^2-1} = \\tan\\theta$' } },
      { id: 'd', text: { ar: 'جدول $\\sec^{-1}$ مباشرة', en: 'Direct $\\sec^{-1}$ table rule' } },
    ],
    correctId: 'c',
    hint: { ar: 'الجذر في البسط والمقام $x^4$، لذا لا يطابق جدول $\\sec^{-1}$ المباشر.', en: 'The radical is in the numerator over $x^4$, so no direct inverse formula fits.' },
    explanation: { ar: 'بوضع $x = \\sec\\theta$ ($dx = \\sec\\theta\\tan\\theta\\,d\\theta$) ينتج $\\int \\frac{\\tan^2\\theta\\sec\\theta}{\\sec^4\\theta}\\,d\\theta = \\int \\sin^2\\theta\\cos\\theta\\,d\\theta = \\frac{1}{3}\\sin^3\\theta+C$.', en: '$x = \\sec\\theta$ simplifies it to $\\int \\frac{\\tan^2\\theta}{\\sec^3\\theta}\\,d\\theta = \\int \\sin^2\\theta\\cos\\theta\\,d\\theta$, finishing directly!' },
    firstStepTex: R`x = \sec\theta \implies \int \frac{\tan\theta(\sec\theta\tan\theta)}{\sec^4\theta}\,d\theta = \int \sin^2\theta\cos\theta\,d\theta`,
    treePath: { ar: '5 ← 5D (تعويض مثلثي $u = a\\sec\\theta$)', en: '5 → 5D (Trig Sub $u = a\\sec\\theta$)' },
    nodeId: 'trigsub-sec',
    skillId: '7.3.3',
  },

  // ---- PARTIAL FRACTIONS & MISC (6) ----
  {
    id: 'q-pf-1',
    category: 'partial_misc',
    integralTex: R`\int \frac{2x + 3}{x(x + 1)^2}\,dx`,
    prompt: { ar: 'ما الشكل الصحيح لتفكيك الكسور الجزئية؟', en: 'Which partial fraction decomposition template is correct?' },
    choices: [
      { id: 'a', text: { ar: '$\\frac{A}{x} + \\frac{B}{x+1}$', en: '$\\frac{A}{x} + \\frac{B}{x+1}$' } },
      { id: 'b', text: { ar: '$\\frac{A}{x} + \\frac{B}{x+1} + \\frac{C}{(x+1)^2}$', en: '$\\frac{A}{x} + \\frac{B}{x+1} + \\frac{C}{(x+1)^2}$' } },
      { id: 'c', text: { ar: '$\\frac{A}{x} + \\frac{Bx+C}{(x+1)^2}$', en: '$\\frac{A}{x} + \\frac{Bx+C}{(x+1)^2}$' } },
      { id: 'd', text: { ar: '$\\frac{Ax}{x+1} + \\frac{B}{(x+1)^2}$', en: '$\\frac{Ax}{x+1} + \\frac{B}{(x+1)^2}$' } },
    ],
    correctId: 'b',
    hint: { ar: 'العامل الخطي $(x+1)^2$ مكرر من الدرجة 2 لا تربيعي غير قابل للتحليل.', en: '$(x+1)^2$ is a REPEATED linear factor of multiplicity 2.' },
    explanation: { ar: 'لكل عامل خطي مكرر $(x-a)^k$ نكتب ثوابت من الأس 1 حتى $k$: حد لـ $(x+1)$ وحد لـ $(x+1)^2$ بالإضافة لحد $x$.', en: 'Repeated linear $(x+1)^2$ requires both $B/(x+1)$ and $C/(x+1)^2$, plus $A/x$.' },
    firstStepTex: R`\frac{2x+3}{x(x+1)^2} = \frac{A}{x} + \frac{B}{x+1} + \frac{C}{(x+1)^2}`,
    treePath: { ar: '6 ← 6C (عوامل خطية مكررة)', en: '6 → 6C (Repeated Linear Factors)' },
    nodeId: 'pf-repeated-lin',
    skillId: '7.4.2',
  },
  {
    id: 'q-pf-2',
    category: 'partial_misc',
    integralTex: R`\int \frac{x + 4}{x(x^2 + 4)}\,dx`,
    prompt: { ar: 'ما شكل التفكيك الصحيح مع العامل التربيعي $x^2+4$؟', en: 'How should the irreducible factor $x^2+4$ be written?' },
    choices: [
      { id: 'a', text: { ar: '$\\frac{A}{x} + \\frac{Bx + C}{x^2 + 4}$', en: '$\\frac{A}{x} + \\frac{Bx + C}{x^2 + 4}$' } },
      { id: 'b', text: { ar: '$\\frac{A}{x} + \\frac{B}{x^2+4}$', en: '$\\frac{A}{x} + \\frac{B}{x^2+4}$' } },
      { id: 'c', text: { ar: '$\\frac{A}{x} + \\frac{B}{x+2} + \\frac{C}{x-2}$', en: '$\\frac{A}{x} + \\frac{B}{x+2} + \\frac{C}{x-2}$' } },
      { id: 'd', text: { ar: 'قسمة مطولة أولاً', en: 'Long division first' } },
    ],
    correctId: 'a',
    hint: { ar: '$x^2+4$ غير قابل للتحليل في $\\mathbb{R}$، ودرجة البسط أقل من المقام ($1 < 3$).', en: '$x^2+4$ does not factor over $\\mathbb{R}$, and $\\deg P = 1 < 3$.' },
    explanation: { ar: 'كل عامل تربيعي غير قابل للتحليل يأخذ بسطاً خطياً $Bx+C$؛ بعد إيجاد الثوابت نفصل $\\frac{Bx}{x^2+4} \\to \\ln$ و $\\frac{C}{x^2+4} \\to \\tan^{-1}$.', en: 'An irreducible quadratic gets $Bx+C$ in the numerator, later splitting into $\\ln(x^2+4)$ and $\\tan^{-1}(x/2)$.' },
    firstStepTex: R`\frac{x+4}{x(x^2+4)} = \frac{A}{x} + \frac{Bx+C}{x^2+4}`,
    treePath: { ar: '6 ← 6D (عوامل تربيعية غير قابلة للتحليل)', en: '6 → 6D (Irreducible Quadratic)' },
    nodeId: 'pf-irred-quad',
    skillId: '7.4.3',
  },
  {
    id: 'q-pf-3',
    category: 'partial_misc',
    integralTex: R`\int \frac{x^2}{(1 + x^2)^2}\,dx`,
    prompt: { ar: 'ما أسرع مدخلين صالحين لهذا العامل التربيعي المكرر؟', en: 'What handles $(1+x^2)^2$ cleanly?' },
    choices: [
      { id: 'a', text: { ar: 'تحويل $x^2 = (1+x^2)-1$ أو التفكيك $\\frac{Ax+B}{1+x^2}+\\frac{Cx+D}{(1+x^2)^2}$ ثم $x=\\tan\\theta$', en: 'Rewrite $x^2=(1+x^2)-1$ (or decompose) and integrate $1/(1+x^2)^2$ via $x=\\tan\\theta$' } },
      { id: 'b', text: { ar: '$\\frac{A}{1+x^2} + \\frac{B}{(1+x^2)^2}$ ثم $\\ln(1+x^2)$ فقط', en: '$\\frac{A}{1+x^2} + \\frac{B}{(1+x^2)^2}$ giving $\\ln$ only' } },
      { id: 'c', text: { ar: 'تعويض $u = 1+x^2$ مباشرة', en: 'Direct $u$-sub $u = 1+x^2$' } },
      { id: 'd', text: { ar: 'الأجزاء $u = x^2$', en: 'IBP with $u = x^2$' } },
    ],
    correctId: 'a',
    hint: { ar: 'لاحظ أن $x^2 = (1+x^2) - 1$، والجزء $\\frac{1}{(1+x^2)^2}$ يحتاج $x = \\tan\\theta$.', en: 'Split $x^2 = (1+x^2) - 1$, leaving $1/(1+x^2)$ and $1/(1+x^2)^2$.' },
    explanation: { ar: '$\\frac{x^2}{(1+x^2)^2} = \\frac{1}{1+x^2} - \\frac{1}{(1+x^2)^2}$؛ الأول يعطي $\\tan^{-1} x$ والثاني يتحول بـ $x=\\tan\\theta$ إلى $\\int \\cos^2\\theta\\,d\\theta$.', en: 'Gives $\\int \\frac{dx}{1+x^2} - \\int \\frac{dx}{(1+x^2)^2}$; the second uses $x=\\tan\\theta \\to \\int\\cos^2\\theta\\,d\\theta$.' },
    firstStepTex: R`= \int \frac{dx}{1+x^2} - \int \frac{dx}{(1+x^2)^2}, \quad \text{set } x = \tan\theta \text{ on the second}`,
    treePath: { ar: '6 ← 6E + 5C (تربيعية مكررة + مثلثي)', en: '6 → 6E + 5C (Repeated Quad + Trig Sub)' },
    nodeId: 'pf-rep-quad',
    skillId: '7.4.4',
  },
  {
    id: 'q-pf-4',
    category: 'partial_misc',
    integralTex: R`\int \frac{dx}{x^{1/2} - x^{1/3}}`,
    prompt: { ar: 'ما التعويض الذي يزيل الجذرين $x^{1/2}$ و $x^{1/3}$ معاً؟', en: 'Which substitution clears both fractional exponents simultaneously?' },
    choices: [
      { id: 'a', text: { ar: '$u = x^{1/2}$ فقط', en: '$u = x^{1/2}$ only' } },
      { id: 'b', text: { ar: '$u = x^{1/6}$ لأن $\\operatorname{lcm}(2,3)=6$ وبالتالي $dx = 6u^5\\,du$', en: '$u = x^{1/6}$ (since $\\operatorname{lcm}(2,3)=6$), so $dx = 6u^5\\,du$' } },
      { id: 'c', text: { ar: '$u = x^{1/5}$', en: '$u = x^{1/5}$' } },
      { id: 'd', text: { ar: 'الأجزاء $u = x^{1/2}$', en: 'IBP with $u = x^{1/2}$' } },
    ],
    correctId: 'b',
    hint: { ar: 'احسب المضاعف المشترك الأصغر لمقامي الأسس $2$ و $3$.', en: 'Find the LCM of denominators $2$ and $3$.' },
    explanation: { ar: 'بوضع $u = x^{1/6}$ ($x=u^6$) يصبح التكامل $\\int \\frac{6u^5}{u^3 - u^2}\\,du = \\int \\frac{6u^3}{u - 1}\\,du$ ثم قسمة مطولة!', en: 'Setting $x = u^6$ wipes out both roots, giving $\\int \\frac{6u^3}{u-1}\\,du$, which resolves by polynomial long division!' },
    firstStepTex: R`u = x^{1/6} \implies x = u^6,\; dx = 6u^5\,du \implies \int \frac{6u^3}{u - 1}\,du`,
    treePath: { ar: '7 ← 7A (تعويض المضاعف المشترك LCM)', en: '7 → 7A (LCM Fractional-Power Sub)' },
    nodeId: 'misc-lcm',
    skillId: '7.5.1',
  },
  {
    id: 'q-pf-5',
    category: 'partial_misc',
    integralTex: R`\int \frac{dx}{3 + 5\cos x}`,
    prompt: { ar: 'ما الطريقة القياسية لحل كسر يحتوي $a + b\\cos x$ في المقام؟', en: 'Which technique transforms $a + b\\cos x$ in a denominator?' },
    choices: [
      { id: 'a', text: { ar: 'تعويض نصف الزاوية Weierstrass: $u = \\tan(x/2)$', en: 'Weierstrass substitution: $u = \\tan(x/2)$' } },
      { id: 'b', text: { ar: 'متطابقة ضرب إلى جمع', en: 'Product-to-Sum identity' } },
      { id: 'c', text: { ar: 'الأجزاء الدوري', en: 'Cyclic IBP' } },
      { id: 'd', text: { ar: 'تعويض $u = 3 + 5\\cos x$', en: 'Direct $u$-sub $u = 3+5\\cos x$' } },
    ],
    correctId: 'a',
    hint: { ar: '$\\sin x$ غير موجودة في البسط، والمقام يحوي جمعاً مع $\\cos x$.', en: 'No $\\sin x$ is in the numerator, and the denominator adds a constant to $\\cos x$.' },
    explanation: { ar: 'نستخدم $\\cos x = \\frac{1-u^2}{1+u^2}$ و $dx = \\frac{2\\,du}{1+u^2}$ فتصبح $\\int \\frac{du}{4-u^2}$ التي تُحل بـ $\\tanh^{-1}$ أو الكسور الجزئية.', en: 'Substituting $\\cos x = \\frac{1-u^2}{1+u^2}$ and $dx = \\frac{2\\,du}{1+u^2}$ simplifies directly to $\\int \\frac{du}{4-u^2}$.' },
    firstStepTex: R`u = \tan\left(\frac{x}{2}\right) \implies \int \frac{du}{4 - u^2} = \frac{1}{4}\ln\left|\frac{2+u}{2-u}\right| + C`,
    treePath: { ar: '7 ← 7C (تعويض Weierstrass)', en: '7 → 7C (Weierstrass Substitution)' },
    nodeId: 'misc-weierstrass',
    skillId: '7.5.3',
  },
  {
    id: 'q-pf-6',
    category: 'partial_misc',
    integralTex: R`\int \frac{x\,dx}{(1+x^2) + \sqrt{1+x^2}}`,
    prompt: { ar: 'كيف تبسّط هذا الكسر إلى كسور جزئية سريعة؟', en: 'How do you convert this into easy partial fractions?' },
    choices: [
      { id: 'a', text: { ar: 'تعويض الجذر $u = \\sqrt{1+x^2}$ لأن $u\\,du = x\\,dx$', en: 'Set $u = \\sqrt{1+x^2}$ since $u\\,du = x\\,dx$' } },
      { id: 'b', text: { ar: 'تعويض مثلثي $x = \\sin\\theta$', en: 'Trig Sub $x = \\sin\\theta$' } },
      { id: 'c', text: { ar: 'توزيع البسط على الجمع في المقام', en: 'Split fraction across the denominator sum' } },
      { id: 'd', text: { ar: 'أجزاء $dv = x\\,dx$', en: 'IBP with $dv = x\\,dx$' } },
    ],
    correctId: 'a',
    hint: { ar: 'لاحظ أن $1+x^2 = u^2$ وأن $x\\,dx$ جاهز في البسط!', en: '$1+x^2 = u^2$ and $x\\,dx$ is sitting in the numerator!' },
    explanation: { ar: 'بوضع $u = \\sqrt{1+x^2}$ نحصل على $\\int \\frac{u\\,du}{u^2+u} = \\int \\frac{du}{u+1} = \\ln(1+\\sqrt{1+x^2})+C$ فوراً!', en: 'With $u = \\sqrt{1+x^2}$, $u$ cancels cleanly: $\\int \\frac{u\\,du}{u(u+1)} = \\ln(1+\\sqrt{1+x^2}) + C$.' },
    firstStepTex: R`u = \sqrt{1+x^2},\; u\,du = x\,dx \implies \int \frac{du}{u + 1} = \ln(1 + \sqrt{1+x^2}) + C`,
    treePath: { ar: '7 ← 7B (تعويض الجذر الكامل)', en: '7 → 7B (Rationalizing Radical Sub)' },
    nodeId: 'misc-radical',
    skillId: '7.5.2',
  },

  // ---- IMPROPER & DEFINITE (6) ----
  {
    id: 'q-imp-1',
    category: 'improper_def',
    integralTex: R`\int_{-1}^{1} \frac{dx}{x^2}`,
    prompt: { ar: 'انتبه قبل استخدام قاعدة القوى! ما الصواب هنا؟', en: 'Stop before using the Power Rule! What happens on $[-1, 1]$?' },
    choices: [
      { id: 'a', text: { ar: 'تطبيق مباشر: $[-x^{-1}]_{-1}^{1} = -2$', en: 'Direct evaluation gives $[-x^{-1}]_{-1}^{1} = -2$' } },
      { id: 'b', text: { ar: 'التكامل معتل (Type II) بسبب انعدام المقام عند $x=0 \\in (-1,1)$ ويجب تقسيمه، وهو متباعد (Divergent)', en: 'Improper Type II at interior $x=0$: must split at $0$, and both pieces diverge' } },
      { id: 'c', text: { ar: 'يساوي $0$ لأن الدالة زوجية', en: 'Equals $0$ by symmetry' } },
      { id: 'd', text: { ar: 'يساوي $\\ln|1| - \\ln|-1| = 0$', en: 'Gives $\\ln|1| - \\ln|-1| = 0$' } },
    ],
    correctId: 'b',
    hint: { ar: 'هل الدالة متصلة على كامل $[-1, 1]$؟ انظر عند $x = 0$.', en: 'Check continuity everywhere inside $[-1, 1]$!' },
    explanation: { ar: 'بما أن $x = 0$ داخل $(-1, 1)$، فهو تكامل معتل من النوع الثاني: $\\lim_{t\\to 0^+}\\int_t^1 x^{-2}\\,dx = +\\infty$، فالتكامل متباعد (Divergent) ولا يمكن أن تكون المساحة تحت $x^{-2} > 0$ سالبة!', en: 'Because $1/x^2$ blows up at interior $x=0$, splitting at $0$ shows both halves diverge to $+\\infty$.' },
    firstStepTex: R`\int_{-1}^0 \frac{dx}{x^2} + \int_0^1 \frac{dx}{x^2} \implies \text{Divergent}`,
    treePath: { ar: '8 ← 8B (تكامل معتل — انقطاع داخلي)', en: '8 → 8B (Improper Type II Interior Split)' },
    nodeId: 'imp-type2',
    skillId: '7.7.3',
  },
  {
    id: 'q-imp-2',
    category: 'improper_def',
    integralTex: R`\int_{0}^{\infty} x e^{-x}\,dx`,
    prompt: { ar: 'ما الثنائي الصحيح لإيجاد قيمة هذا التكامل؟', en: 'Which combination solves this integral?' },
    choices: [
      { id: 'a', text: { ar: 'استبدال $\\infty$ بـ $t\\to\\infty$ + التكامل بالأجزاء + L\'Hôpital عند $t\\to\\infty$', en: 'Limit $t\\to\\infty$ (Type I) + IBP + L\'Hôpital\'s Rule ($\\infty/\\infty$)' } },
      { id: 'b', text: { ar: 'تعويض $u = x^2$', en: '$u$-Sub $u = x^2$' } },
      { id: 'c', text: { ar: 'تقسيم عند $x=1$', en: 'Split at $x=1$' } },
      { id: 'd', text: { ar: 'قاعدة القوى المباشرة', en: 'Direct Power Rule' } },
    ],
    correctId: 'a',
    hint: { ar: 'حد التكامل العلوي $\\infty$، والداخل جداء $x\\cdot e^{-x}$.', en: 'Upper limit is $\\infty$ and the integrand is polynomial $\\times$ exponential.' },
    explanation: { ar: 'نكتب $\\lim_{t\\to\\infty}\\int_0^t x e^{-x}\\,dx = \\lim_{t\\to\\infty}(1 - \\frac{t+1}{e^t})$؛ وبقاعدة لوبيتال تؤول $\\frac{t+1}{e^t}$ إلى $0$ فيكون الناتج $1$.', en: 'Type I limit + IBP gives $\\lim_{t\\to\\infty}(1 - \\frac{t+1}{e^t}) = 1$ via L\'Hôpital on $t/e^t$.' },
    firstStepTex: R`\lim_{t\to\infty} \left[ -x e^{-x} - e^{-x} \right]_0^t = \lim_{t\to\infty}\left(1 - \frac{t+1}{e^t}\right) = 1`,
    treePath: { ar: '8 ← 8A + 3C (معتل نوع أول + أجزاء)', en: '8 → 8A + 3C (Type I Improper + IBP)' },
    nodeId: 'imp-type1',
    skillId: '7.7.1',
  },
  {
    id: 'q-imp-3',
    category: 'improper_def',
    integralTex: R`\frac{d}{dx}\left[\int_{\sin x}^{x^3} \sqrt{1 + t^4}\,dt\right]`,
    prompt: { ar: 'هل تحتاج إلى إيجاد تكامل $\\sqrt{1+t^4}$؟ وماذا تفعل؟', en: 'Do you integrate $\\sqrt{1+t^4}$? What rule applies?' },
    choices: [
      { id: 'a', text: { ar: 'نعم، بتعويض مثلثي لـ $\\sqrt{1+t^4}$', en: 'Yes, Trig Sub on $\\sqrt{1+t^4}$' } },
      { id: 'b', text: { ar: 'لا تكامل! طبّق FTC Part 1 (قاعدة لايبنتز) مباشرة للحدين المتغيرين', en: 'Do NOT integrate! Apply FTC Part 1 (Leibniz rule) directly' } },
      { id: 'c', text: { ar: 'التكامل بالأجزاء ثم الاشتقاق', en: 'IBP then differentiate' } },
      { id: 'd', text: { ar: 'التعويض $u = 1+t^4$', en: '$u$-sub $u = 1+t^4$' } },
    ],
    correctId: 'b',
    hint: { ar: 'المشتقة تلغي التكامل وتُعوّض كل حد مضروباً في مشتقته.', en: 'Differentiation cancels integration — just plug in upper & lower limits with Chain Rule!' },
    explanation: { ar: 'الناتج المباشر هو $\\sqrt{1+(x^3)^4}\\cdot (3x^2) - \\sqrt{1+\\sin^4 x}\\cdot(\\cos x)$.', en: 'Directly yields $\\sqrt{1+x^{12}}(3x^2) - \\sqrt{1+\\sin^4 x}(\\cos x)$.' },
    firstStepTex: R`= \sqrt{1 + x^{12}}\cdot (3x^2) - \sqrt{1 + \sin^4 x}\cdot (\cos x)`,
    treePath: { ar: '8 ← 8C (FTC Part 1 — حدّان متغيران)', en: '8 → 8C (FTC Leibniz Rule)' },
    nodeId: 'def-ftc-mvt-num',
    skillId: '4.6.2',
  },
  {
    id: 'q-imp-4',
    category: 'improper_def',
    integralTex: R`\int_{0}^{9} \frac{dx}{\sqrt[3]{x - 1}}`,
    prompt: { ar: 'ما الوضع الخاص لهذا التكامل على $[0, 9]$؟', en: 'What special condition occurs on $[0, 9]$?' },
    choices: [
      { id: 'a', text: { ar: 'لا يوجد أي عطل عند $x=1$ لأن الجذر تكعيبي', en: 'Continuous everywhere since cube roots allow negatives' } },
      { id: 'b', text: { ar: 'انقطاع عمودي عند $x=1 \\in (0,9) \\implies$ يُقسّم إلى $\\int_0^1 + \\int_1^9$ (متقارب)', en: 'Interior asymptote at $x=1$: split into $\\int_0^1 + \\int_1^9$ (converges)' } },
      { id: 'c', text: { ar: 'تقسيم بكسور جزئية', en: 'Partial Fractions' } },
      { id: 'd', text: { ar: 'متباعد حتماً عند كل جذر في المقام', en: 'Always diverges whenever $x-1$ is in denominator' } },
    ],
    correctId: 'b',
    hint: { ar: 'عند $x=1$ يصبح المقام صفراً رغم أن $1$ داخل الفترة $(0, 9)$، وأس $(x-1)^{-1/3}$ قوته أقل من 1.', en: 'Denominator hits zero at $x=1 \\in (0,9)$, and power $1/3 < 1$ converges!' },
    explanation: { ar: 'نقسّم التكامل عند $x=1$ إلى حدين (من اليسار $t\\to 1^-$ ومن اليمين $s\\to 1^+$)، وكلا النهايتين محدودة لأن الأس $2/3 > 0$ فالتكامل متقارب.', en: 'Splitting at $x=1$ yields two finite one-sided limits since $(x-1)^{2/3} \\to 0$ cleanly.' },
    firstStepTex: R`\lim_{t\to 1^-}\int_0^t (x-1)^{-1/3}\,dx + \lim_{s\to 1^+}\int_s^9 (x-1)^{-1/3}\,dx`,
    treePath: { ar: '8 ← 8B (تكامل معتل نوع ثانٍ عند $x=1$)', en: '8 → 8B (Type II Split at Interior Asymptote)' },
    nodeId: 'imp-type2',
    skillId: '7.7.3',
  },
  {
    id: 'q-imp-5',
    category: 'improper_def',
    integralTex: R`\text{Find } c \in (0, 2) \text{ satisfying Integral MVT for } f(x) = x^2 - 1 \text{ on } [0, 2]`,
    prompt: { ar: 'ماذا تفعل بعد حساب $f_{\\text{avg}}$ وحل $f(c) = f_{\\text{avg}}$؟', en: 'After solving $f(c) = f_{\\text{avg}}$, what critical filter must you apply?' },
    choices: [
      { id: 'a', text: { ar: 'قبول أي جذر حتى لو كان سالباً', en: 'Keep all algebraic roots including negative ones' } },
      { id: 'b', text: { ar: 'رفض أي جذر خارج الفترة المفتوحة $(0, 2)$ مثل الجذر السالب', en: 'Reject any root outside the open interval $(0, 2)$' } },
      { id: 'c', text: { ar: 'حساب $f\'(c) = 0$', en: 'Solve $f\'(c) = 0$ instead' } },
      { id: 'd', text: { ar: 'القسمة على $n$', en: 'Divide by $n$' } },
    ],
    correctId: 'b',
    hint: { ar: 'نظرية القيمة المتوسطة للتكامل تشترط $c \\in (a, b)$ تحديداً.', en: 'Integral MVT requires $c$ strictly inside $(a, b)$.' },
    explanation: { ar: '$f_{\\text{avg}} = \\frac{1}{2}\\int_0^2 (x^2-1)\\,dx = \\frac{1}{3}$، فيكون $c^2 - 1 = \\frac{1}{3} \\implies c = \\pm \\frac{2}{\\sqrt{3}}$. نرفض $-\\frac{2}{\\sqrt{3}}$ ونقبل $\\frac{2}{\\sqrt{3}} \\in (0,2)$ فقط.', en: '$f_{\\text{avg}} = 1/3 \\implies c^2 = 4/3$, so we reject $-2/\\sqrt{3}$ and keep only $c = 2/\\sqrt{3} \\in (0,2)$.' },
    firstStepTex: R`c^2 - 1 = \frac{1}{2}\int_0^2 (x^2-1)\,dx = \frac{1}{3} \implies c = \frac{2}{\sqrt{3}} \in (0, 2)`,
    treePath: { ar: '8 ← 8C (نظرية القيمة المتوسطة للتكامل)', en: '8 → 8C (Integral MVT)' },
    nodeId: 'def-ftc-mvt-num',
    skillId: '4.5.1',
  },
  {
    id: 'q-imp-6',
    category: 'improper_def',
    integralTex: R`\int_{1}^{\infty} \frac{\ln x}{x^2}\,dx`,
    prompt: { ar: 'ما خطوات التقييم الدقيقة لهذا التكامل؟', en: 'What sequence solves this improper integral?' },
    choices: [
      { id: 'a', text: { ar: 'استبدال $\\infty$ بـ $t$ + أجزاء ($u=\\ln x, dv=x^{-2}\\,dx$) + لوبيتال لـ $\\lim_{t\\to\\infty}\\frac{\\ln t}{t}$', en: 'Limit $t\\to\\infty$ + IBP ($u=\\ln x, dv=x^{-2}\\,dx$) + L\'Hôpital on $\\frac{\\ln t}{t}$' } },
      { id: 'b', text: { ar: 'تعويض $u = \\ln x$ يحوله لـ $\\int u\\,du$', en: '$u$-Sub $u = \\ln x$ turns it into $\\int u\\,du$' } },
      { id: 'c', text: { ar: 'متباعد فوراً لأن $\\ln x \\to \\infty$', en: 'Diverges immediately because $\\ln x \\to \\infty$' } },
      { id: 'd', text: { ar: 'الكسور الجزئية', en: 'Partial Fractions' } },
    ],
    correctId: 'a',
    hint: { ar: 'لاحظ وجود $x^2$ في المقام (وليس $x$)، لذا $u = \\ln x$ يستدعي الأجزاء.', en: 'Denominator has $x^2$, not $x$, so $u = \\ln x$ calls for IBP + Type I limit.' },
    explanation: { ar: 'بعد الأجزاء ينتج $\\lim_{t\\to\\infty}\\left[-\\frac{\\ln x + 1}{x}\\right]_1^t = 1 - \\lim_{t\\to\\infty}\\frac{\\ln t + 1}{t} = 1 - 0 = 1$.', en: 'IBP gives $\\lim_{t\\to\\infty}\\left(1 - \\frac{\\ln t + 1}{t}\\right)$, and L\'Hôpital yields $\\frac{\\ln t}{t} \\to 0$, so the integral converges to $1$.' },
    firstStepTex: R`\lim_{t\to\infty}\left[-\frac{\ln x}{x} - \frac{1}{x}\right]_1^t = 1 - 0 = 1`,
    treePath: { ar: '8 ← 8A + 3B (معتل نوع أول + أجزاء مع $\\ln$)', en: '8 → 8A + 3B (Type I + Log IBP)' },
    nodeId: 'imp-type1',
    skillId: '7.7.1',
  },
];
