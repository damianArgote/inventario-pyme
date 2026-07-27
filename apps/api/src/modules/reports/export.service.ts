import { Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service.js';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

export interface ReportColumn {
  header: string;
  key: string;
  width?: number;
}

export interface ReportData {
  title: string;
  columns: ReportColumn[];
  rows: Record<string, unknown>[];
  totals?: Record<string, unknown>;
}

@Injectable()
export class ExportService {
  constructor(private readonly configService: ConfigService) {}

  async generateExcel(data: ReportData): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet(data.title);

    // Get business name for header
    const config = await this.configService.getConfig();

    // Header row
    sheet.mergeCells(1, 1, 1, data.columns.length);
    const titleCell = sheet.getCell('A1');
    titleCell.value = `${config.businessName} — ${data.title}`;
    titleCell.font = { bold: true, size: 14 };
    titleCell.alignment = { horizontal: 'center' };

    // Date range row
    sheet.mergeCells(2, 1, 2, data.columns.length);
    const dateCell = sheet.getCell('A2');
    dateCell.value = `Generado: ${new Date().toLocaleDateString('es-AR')}`;
    dateCell.font = { size: 10, italic: true };
    dateCell.alignment = { horizontal: 'center' };

    // Column headers
    const headerRow = sheet.addRow(data.columns.map((c) => c.header));
    headerRow.font = { bold: true };
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF4472C4' },
      };
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
      cell.border = {
        bottom: { style: 'thin' },
      };
    });

    // Data rows
    for (const row of data.rows) {
      sheet.addRow(data.columns.map((c) => row[c.key]));
    }

    // Totals row
    if (data.totals) {
      const totalRow = sheet.addRow(
        data.columns.map((c) => data.totals![c.key] ?? ''),
      );
      totalRow.font = { bold: true };
      totalRow.eachCell((cell) => {
        cell.border = { top: { style: 'double' } };
      });
    }

    // Auto-width columns
    data.columns.forEach((col, i) => {
      sheet.getColumn(i + 1).width = col.width ?? 15;
    });

    return workbook.xlsx.writeBuffer() as Promise<Buffer>;
  }

  async generatePdf(data: ReportData): Promise<Buffer> {
    return new Promise(async (resolve) => {
      const config = await this.configService.getConfig();
      const doc = new PDFDocument({ size: 'A4', margin: 50 });

      const chunks: Buffer[] = [];
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc
        .fontSize(18)
        .font('Helvetica-Bold')
        .text(config.businessName, { align: 'center' });
      doc.moveDown(0.3);
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text(data.title, { align: 'center' });
      doc.moveDown(0.3);
      doc
        .fontSize(10)
        .font('Helvetica-Oblique')
        .text(`Generado: ${new Date().toLocaleDateString('es-AR')}`, {
          align: 'center',
        });
      doc.moveDown(1);

      // Table
      const colWidths = data.columns.map((c) => c.width ?? 80);
      const tableWidth = colWidths.reduce((a, b) => a + b, 0);
      const startX = (doc.page.width - tableWidth) / 2;
      let y = doc.y;

      // Table header
      doc.font('Helvetica-Bold').fontSize(9);
      let x = startX;
      for (const col of data.columns) {
        doc.text(col.header, x, y, {
          width: colWidths[data.columns.indexOf(col)],
          align: 'left',
        });
        x += colWidths[data.columns.indexOf(col)];
      }
      y += 20;

      // Separator line
      doc
        .moveTo(startX, y)
        .lineTo(startX + tableWidth, y)
        .stroke();
      y += 5;

      // Data rows
      doc.font('Helvetica').fontSize(8);
      for (const row of data.rows) {
        // Check for page break
        if (y > doc.page.height - 80) {
          doc.addPage();
          y = 50;
        }

        x = startX;
        for (const col of data.columns) {
          const value = row[col.key];
          const text =
            typeof value === 'number'
              ? value.toLocaleString('es-AR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : String(value ?? '');
          doc.text(text, x, y, {
            width: colWidths[data.columns.indexOf(col)],
            align: 'left',
          });
          x += colWidths[data.columns.indexOf(col)];
        }
        y += 15;
      }

      // Totals row
      if (data.totals) {
        y += 5;
        doc
          .moveTo(startX, y)
          .lineTo(startX + tableWidth, y)
          .stroke();
        y += 5;
        doc.font('Helvetica-Bold').fontSize(9);
        x = startX;
        for (const col of data.columns) {
          const value = data.totals[col.key];
          const text =
            typeof value === 'number'
              ? value.toLocaleString('es-AR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })
              : String(value ?? '');
          doc.text(text, x, y, {
            width: colWidths[data.columns.indexOf(col)],
            align: 'left',
          });
          x += colWidths[data.columns.indexOf(col)];
        }
      }

      // Footer
      const footerY = doc.page.height - 40;
      doc
        .fontSize(8)
        .font('Helvetica-Oblique')
        .text(`${config.businessName} — ${data.title}`, startX, footerY, {
          align: 'center',
          width: tableWidth,
        });

      doc.end();
    });
  }

  buildSalesReportData(
    rows: Record<string, unknown>[],
    grandTotal: number,
    totalCount: number,
  ): ReportData {
    return {
      title: 'Reporte de Ventas',
      columns: [
        { header: 'Período', key: 'label', width: 25 },
        { header: 'Total', key: 'total', width: 20 },
        { header: 'Transacciones', key: 'count', width: 20 },
        { header: 'Promedio', key: 'average', width: 20 },
      ],
      rows,
      totals: {
        label: 'TOTAL',
        total: grandTotal,
        count: totalCount,
        average: totalCount > 0 ? grandTotal / totalCount : 0,
      },
    };
  }

  buildPurchasesReportData(
    rows: Record<string, unknown>[],
    grandTotal: number,
    totalCount: number,
  ): ReportData {
    return {
      title: 'Reporte de Compras',
      columns: [
        { header: 'Período', key: 'label', width: 25 },
        { header: 'Total', key: 'total', width: 20 },
        { header: 'Transacciones', key: 'count', width: 20 },
        { header: 'Promedio', key: 'average', width: 20 },
      ],
      rows,
      totals: {
        label: 'TOTAL',
        total: grandTotal,
        count: totalCount,
        average: totalCount > 0 ? grandTotal / totalCount : 0,
      },
    };
  }

  buildProfitReportData(
    rows: Record<string, unknown>[],
    totalRevenue: number,
    totalCost: number,
  ): ReportData {
    return {
      title: 'Reporte de Ganancias',
      columns: [
        { header: 'Período', key: 'label', width: 25 },
        { header: 'Ingresos', key: 'revenue', width: 20 },
        { header: 'Costos', key: 'cost', width: 20 },
        { header: 'Ganancia', key: 'profit', width: 20 },
        { header: 'Margen %', key: 'margin', width: 15 },
      ],
      rows,
      totals: {
        label: 'TOTAL',
        revenue: totalRevenue,
        cost: totalCost,
        profit: totalRevenue - totalCost,
        margin:
          totalRevenue > 0
            ? ((totalRevenue - totalCost) / totalRevenue) * 100
            : 0,
      },
    };
  }

  buildStockValuationData(
    rows: Record<string, unknown>[],
    totalValue: number,
  ): ReportData {
    return {
      title: 'Valuación de Stock',
      columns: [
        { header: 'Producto', key: 'name', width: 30 },
        { header: 'SKU', key: 'sku', width: 15 },
        { header: 'Categoría', key: 'categoryName', width: 20 },
        { header: 'Cantidad', key: 'quantity', width: 15 },
        { header: 'Costo Unit.', key: 'unitCost', width: 15 },
        { header: 'Valor Total', key: 'totalValue', width: 20 },
      ],
      rows,
      totals: { name: 'TOTAL', totalValue },
    };
  }
}
