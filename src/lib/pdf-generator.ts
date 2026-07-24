// Client-side PDF generator using pdfmake.
// Produces ATS-safe PDF (single column, plain text, selectable text).
//
// Lazy-loaded: pdfmake (~500KB) only fetched when user clicks download.
// Triggered via dynamic import() so it never impacts initial page load.

import { buildCVData, buildCVFilename, type CVData } from './cv-data';

// Type-only import for pdfmake (actual import is dynamic inside generatePdf)
type TDocumentDefinitions = any;

/** Build pdfmake document definition from CV data. */
const buildDocDefinition = (cv: CVData): TDocumentDefinitions => {
  const sections: any[] = [];

  // === HEADER (contact info) ===
  sections.push({
    text: cv.contact.name.toUpperCase(),
    style: 'name',
    alignment: 'center',
  });
  sections.push({
    text: cv.contact.title,
    style: 'title',
    alignment: 'center',
    margin: [0, 2, 0, 6],
  });
  sections.push({
    text: [
      `${cv.contact.location}`,
      { text: '  |  ', color: '#999999' },
      `${cv.contact.email}`,
      { text: '  |  ', color: '#999999' },
      `${cv.contact.phone}`,
    ],
    style: 'contact',
    alignment: 'center',
    margin: [0, 0, 0, 4],
  });
  sections.push({
    text: [
      `${cv.contact.github}`,
      { text: '  |  ', color: '#999999' },
      `LinkedIn: ${cv.contact.linkedin}`,
      { text: '  |  ', color: '#999999' },
      `${cv.contact.website}`,
    ],
    style: 'contact',
    alignment: 'center',
    margin: [0, 0, 0, 10],
  });

  // === PROFESSIONAL SUMMARY ===
  sections.push({ text: 'PROFESSIONAL SUMMARY', style: 'sectionHeading' });
  sections.push({
    text: cv.summary,
    style: 'body',
    margin: [0, 2, 0, 10],
  });

  // === EXPERIENCE ===
  sections.push({ text: 'EXPERIENCE', style: 'sectionHeading' });

  for (const exp of cv.experience) {
    sections.push({
      text: exp.company,
      style: 'companyName',
      margin: [0, 8, 0, 0],
    });
    sections.push({
      text: `${exp.role}  |  ${exp.location}  |  ${exp.dateRange}`,
      style: 'roleLine',
      margin: [0, 1, 0, 4],
    });

    for (const project of exp.projects) {
      sections.push({
        text: `${project.name} (${project.role})`,
        style: 'projectTitle',
        margin: [0, 4, 0, 1],
      });
      if (project.description) {
        sections.push({
          text: project.description,
          style: 'body',
          margin: [0, 1, 0, 2],
        });
      }
      // Key points (scan-friendly summary)
      if (project.keypoints.length > 0) {
        sections.push({
          ul: project.keypoints.map((kp) => ({ text: kp, style: 'keypoint' })),
          margin: [0, 1, 0, 2],
        });
      }
      if (project.techStack.length > 0) {
        sections.push({
          text: `Stack: ${project.techStack.join(', ')}`,
          style: 'stack',
          margin: [0, 1, 0, 2],
        });
      }
      if (project.achievements.length > 0) {
        sections.push({
          ul: project.achievements.map((a) => ({
            text: a,
            style: 'bullet',
          })),
          margin: [0, 1, 0, 4],
        });
      }
    }
  }

  // === EDUCATION ===
  sections.push({ text: 'EDUCATION', style: 'sectionHeading' });

  for (const edu of cv.education) {
    sections.push({
      text: edu.institution,
      style: 'companyName',
      margin: [0, 6, 0, 0],
    });
    sections.push({
      text: `${edu.degree}  |  ${edu.year}  |  GPA: ${edu.gpa.toFixed(2)}  |  TOEFL: ${edu.toefl}`,
      style: 'roleLine',
      margin: [0, 1, 0, 4],
    });
  }

  // === SKILLS ===
  sections.push({ text: 'SKILLS', style: 'sectionHeading' });

  for (const cat of cv.skills) {
    sections.push({
      text: [
        { text: `${cat.category}: `, style: 'skillCategory' },
        { text: cat.items.join(', '), style: 'body' },
      ],
      margin: [0, 1, 0, 2],
    });
  }

  // === LANGUAGES ===
  sections.push({ text: 'LANGUAGES', style: 'sectionHeading', margin: [0, 8, 0, 0] });
  sections.push({
    text: cv.languages.map((l) => `${l.name} (${l.proficiency})`).join(', '),
    style: 'body',
    margin: [0, 2, 0, 10],
  });

  return {
    content: sections,
    styles: {
      name: { fontSize: 18, bold: true },
      title: { fontSize: 11, color: '#555555' },
      contact: { fontSize: 9, color: '#666666' },
      sectionHeading: {
        fontSize: 11,
        bold: true,
        margin: [0, 10, 0, 2],
        // Thin bottom border via decoration is complex in pdfmake; keep simple
      },
      body: { fontSize: 10, lineHeight: 1.25 },
      companyName: { fontSize: 11, bold: true },
      roleLine: { fontSize: 10, italics: true, color: '#444444' },
      projectTitle: { fontSize: 10, bold: true },
      stack: { fontSize: 9, color: '#666666' },
      bullet: { fontSize: 10, lineHeight: 1.2 },
      keypoint: { fontSize: 10, bold: true, lineHeight: 1.2 },
      skillCategory: { fontSize: 10, bold: true },
      footerLeft: { fontSize: 8, color: '#999999' },
      footerRight: { fontSize: 8, color: '#999999' },
    },
    defaultStyle: {
      font: 'Roboto',
      columnGap: 20,
    },
    pageSize: 'LETTER',
    pageMargins: [50, 40, 50, 50],
    info: {
      title: `${cv.contact.name} - CV`,
      author: cv.contact.name,
      subject: 'Curriculum Vitae',
    },
    footer: (currentPage: number, pageCount: number) => ({
      columns: [
        {
          text: `${cv.contact.name} — ${cv.contact.title}`,
          alignment: 'left' as const,
          style: 'footerLeft',
        },
        {
          text: `Page ${currentPage} of ${pageCount}`,
          alignment: 'right' as const,
          style: 'footerRight',
        },
      ],
      margin: [50, 10, 50, 0],
    }),
  };
};

/**
 * Generate and download ATS-safe PDF.
 * Lazy-loads pdfmake on first call (~500KB).
 *
 * @param variant - 'full' (all projects) or 'concise' (highlighted projects only)
 */
export const downloadATSPdf = async (variant: 'full' | 'concise' = 'full'): Promise<void> => {
  const cv = buildCVData(variant);
  const docDefinition = buildDocDefinition(cv);

  // Dynamic import — pdfmake only fetched when user actually clicks download
  const pdfMake = (await import('pdfmake/build/pdfmake')).default;
  // Vite-style import for the vfs (virtual file system with font data)
  const pdfFonts = (await import('pdfmake/build/vfs_fonts')).default;

  const vfs = (pdfFonts as any).pdfMake?.vfs ?? (pdfFonts as any).vfs;
  pdfMake.vfs = vfs;

  // Roboto is pdfmake's bundled default font. Register all 4 variants
  // (normal/bold/italics/bolditalics) so any style combination works
  // without "Font X in style Y is not defined" errors.
  pdfMake.fonts = {
    Roboto: {
      normal: 'Roboto-Regular.ttf',
      bold: 'Roboto-Medium.ttf',
      italics: 'Roboto-Italic.ttf',
      bolditalics: 'Roboto-MediumItalic.ttf',
    },
  };

  return new Promise((resolve, reject) => {
    try {
      const pdfDoc = pdfMake.createPdf(docDefinition);
      pdfDoc.download(buildCVFilename(variant));
      resolve();
    } catch (err) {
      reject(err);
    }
  });
};
