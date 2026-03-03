import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Card,
  CardBody,
  Input,
  Button,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from '@heroui/react';
import {
  TrashIcon,
  PlusIcon,
  DocumentArrowDownIcon,
  BuildingOfficeIcon,
} from '@heroicons/react/24/outline';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

const InvoiceGenerator: React.FC = () => {
  // Company details (Denkim Technologies Ltd)
  const [companyDetails] = useState({
    name: 'Denkim Technologies Ltd',
    email: 'info@denkim.com',
    address: '123 Innovation Drive, Tech City, TC 10101',
    phone: '+1 (555) 123-4567',
  });

  // Client details
  const [clientDetails, setClientDetails] = useState({
    name: 'Client Name',
    email: 'client@example.com',
    address: '456 Client Avenue, Business District, BD 20202',
  });

  // Invoice metadata
  const [invoiceDetails, setInvoiceDetails] = useState({
    number: 'INV-2025-001',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    poNumber: 'PO-12345',
  });

  // Line items
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: 'Software Development Services', quantity: 40, rate: 150 },
    { id: '2', description: 'Cloud Infrastructure Setup', quantity: 1, rate: 2500 },
  ]);

  const [taxRate, setTaxRate] = useState(10); // percentage
  const [discount, setDiscount] = useState(0); // flat discount

  // Handlers for line items
  const addItem = () => {
    const newId = (items.length + 1).toString();
    setItems([...items, { id: newId, description: '', quantity: 1, rate: 0 }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.rate, 0);
  const discountAmount = discount;
  const taxableAmount = subtotal - discountAmount;
  const tax = (taxableAmount * taxRate) / 100;
  const total = taxableAmount + tax;

  // Ref for printing
  const invoicePreviewRef = useRef<HTMLDivElement>(null);
  const handlePrint = useReactToPrint({
    content: () => invoicePreviewRef.current,
    documentTitle: `Invoice-${invoiceDetails.number}`,
    onAfterPrint: () => console.log('Print completed'),
  });

  return (
    <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Form */}
      <Card className="p-6 shadow-xl border-t-4 border-indigo-500">
        <CardBody>
          <h2 className="text-3xl font-bold text-indigo-800 mb-6 flex items-center gap-2">
            <BuildingOfficeIcon className="h-8 w-8" />
            Invoice Details
          </h2>

          {/* Invoice Metadata */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Input
              label="Invoice Number"
              value={invoiceDetails.number}
              onChange={(e) => setInvoiceDetails({ ...invoiceDetails, number: e.target.value })}
              variant="bordered"
            />
            <Input
              label="Date"
              type="date"
              value={invoiceDetails.date}
              onChange={(e) => setInvoiceDetails({ ...invoiceDetails, date: e.target.value })}
              variant="bordered"
            />
            <Input
              label="Due Date"
              type="date"
              value={invoiceDetails.dueDate}
              onChange={(e) => setInvoiceDetails({ ...invoiceDetails, dueDate: e.target.value })}
              variant="bordered"
            />
            <Input
              label="PO Number"
              value={invoiceDetails.poNumber}
              onChange={(e) => setInvoiceDetails({ ...invoiceDetails, poNumber: e.target.value })}
              variant="bordered"
            />
          </div>

          {/* From Section (Company) - read-only for demo */}
          <h3 className="text-lg font-semibold text-indigo-700 mt-4 mb-2">From (Your Company)</h3>
          <div className="space-y-3">
            <Input label="Company Name" value={companyDetails.name} isReadOnly variant="flat" />
            <Input label="Email" value={companyDetails.email} isReadOnly variant="flat" />
            <Input label="Address" value={companyDetails.address} isReadOnly variant="flat" />
            <Input label="Phone" value={companyDetails.phone} isReadOnly variant="flat" />
          </div>

          {/* To Section (Client) */}
          <h3 className="text-lg font-semibold text-indigo-700 mt-6 mb-2">Bill To</h3>
          <div className="space-y-3">
            <Input
              label="Client Name"
              value={clientDetails.name}
              onChange={(e) => setClientDetails({ ...clientDetails, name: e.target.value })}
              variant="bordered"
            />
            <Input
              label="Client Email"
              value={clientDetails.email}
              onChange={(e) => setClientDetails({ ...clientDetails, email: e.target.value })}
              variant="bordered"
            />
            <Input
              label="Client Address"
              value={clientDetails.address}
              onChange={(e) => setClientDetails({ ...clientDetails, address: e.target.value })}
              variant="bordered"
            />
          </div>

          {/* Services Line Items */}
          <h3 className="text-lg font-semibold text-indigo-700 mt-6 mb-2">Services</h3>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <Input
                  className="flex-2"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                  variant="bordered"
                />
                <Input
                  type="number"
                  className="w-20"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                  variant="bordered"
                />
                <Input
                  type="number"
                  className="w-24"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => updateItem(item.id, 'rate', Number(e.target.value))}
                  variant="bordered"
                />
                <Button
                  isIconOnly
                  color="danger"
                  variant="light"
                  onPress={() => removeItem(item.id)}
                >
                  <TrashIcon className="h-5 w-5" />
                </Button>
              </div>
            ))}
            <Button
              startContent={<PlusIcon className="h-5 w-5" />}
              onPress={addItem}
              color="primary"
              variant="flat"
              className="bg-indigo-100 text-indigo-700"
            >
              Add Item
            </Button>
          </div>

          {/* Tax & Discount */}
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Tax Rate (%)"
              value={taxRate}
              onChange={(e) => setTaxRate(Number(e.target.value))}
              variant="bordered"
            />
            <Input
              type="number"
              label="Discount (Kshs)"
              value={discount}
              onChange={(e) => setDiscount(Number(e.target.value))}
              variant="bordered"
            />
          </div>
        </CardBody>
      </Card>

      {/* Right Column: Invoice Preview */}
      <Card className="p-6 shadow-xl border-t-4 border-teal-500">
        <CardBody>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-teal-800">Invoice Preview</h2>
            <Button
              color="primary"
              startContent={<DocumentArrowDownIcon className="h-5 w-5" />}
              onPress={handlePrint}
              className="bg-gradient-to-r from-indigo-600 to-teal-600 text-white"
            >
              Download PDF / Print
            </Button>
          </div>

          {/* Printable Invoice */}
          <div
            ref={invoicePreviewRef}
            className="border-2 border-gray-200 rounded-xl p-8 bg-white shadow-lg"
          >
            {/* Header with Logo & Company */}
            <div className="flex justify-between items-start border-b-2 border-indigo-200 pb-6 mb-6">
              <div className="flex items-center gap-4">
                {/* Logo: Custom design for Denkim Technologies Ltd */}
                <div className="h-16 w-16 bg-gradient-to-br from-indigo-600 to-teal-500 rounded-lg flex items-center justify-center shadow-md">
                  <span className="text-white text-2xl font-bold">D</span>
                </div>
                <div>
                  <h1 className="text-3xl font-extrabold text-gray-800">Denkim Technologies Ltd</h1>
                  <p className="text-sm text-gray-600">Innovative Solutions | Established 2020</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">{companyDetails.address}</p>
                <p className="text-sm text-gray-600">{companyDetails.email}</p>
                <p className="text-sm text-gray-600">{companyDetails.phone}</p>
              </div>
            </div>

            {/* Invoice Title & Metadata */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-4xl font-light text-gray-700">INVOICE</h2>
                <p className="text-sm text-gray-500 mt-1">#{invoiceDetails.number}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-semibold">Date:</span> {invoiceDetails.date}
                </div>
                <div>
                  <span className="font-semibold">Due Date:</span> {invoiceDetails.dueDate}
                </div>
                <div>
                  <span className="font-semibold">PO Number:</span> {invoiceDetails.poNumber}
                </div>
              </div>
            </div>

            {/* Bill To / From */}
            <div className="grid grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-bold text-indigo-700 mb-2">From</h3>
                <p className="font-semibold">{companyDetails.name}</p>
                <p className="text-sm">{companyDetails.address}</p>
                <p className="text-sm">{companyDetails.email}</p>
                <p className="text-sm">{companyDetails.phone}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="font-bold text-teal-700 mb-2">Bill To</h3>
                <p className="font-semibold">{clientDetails.name}</p>
                <p className="text-sm">{clientDetails.address}</p>
                <p className="text-sm">{clientDetails.email}</p>
              </div>
            </div>

            {/* Items Table */}
            <Table className="mt-4" aria-label="Invoice items" removeWrapper>
              <TableHeader>
                <TableColumn className="bg-indigo-100 text-indigo-800 font-bold">DESCRIPTION</TableColumn>
                <TableColumn className="bg-indigo-100 text-indigo-800 font-bold text-right">QTY</TableColumn>
                <TableColumn className="bg-indigo-100 text-indigo-800 font-bold text-right">RATE (Kshs)</TableColumn>
                <TableColumn className="bg-indigo-100 text-indigo-800 font-bold text-right">AMOUNT (Kshs)</TableColumn>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id} className="border-b border-gray-200">
                    <TableCell className="py-3">{item.description || '—'}</TableCell>
                    <TableCell className="py-3 text-right">{item.quantity}</TableCell>
                    <TableCell className="py-3 text-right">{item.rate.toFixed(2)}</TableCell>
                    <TableCell className="py-3 text-right">{(item.quantity * item.rate).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Totals Section */}
            <div className="mt-6 flex flex-col items-end">
              <div className="w-72 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span className="font-mono">Kshs {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-red-600">
                    <span>Discount:</span>
                    <span className="font-mono">Kshs -{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span>Taxable Amount:</span>
                  <span className="font-mono">Kshs {taxableAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Tax ({taxRate}%):</span>
                  <span className="font-mono">Kshs {tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t-2 border-indigo-300 pt-2">
                  <span>Total (Kshs):</span>
                  <span className="font-mono text-indigo-800">Kshs {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Footer Notes */}
            <div className="mt-8 text-sm text-gray-600 border-t border-gray-200 pt-4">
              <p className="font-semibold">Thank you for choosing Denkim Technologies Ltd!</p>
              <p className="mt-1">Payment is due within 30 days. Please include the invoice number with your payment.</p>
              <p className="mt-2 text-xs text-gray-400">For any inquiries, contact accounts@denkim.com</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default InvoiceGenerator;