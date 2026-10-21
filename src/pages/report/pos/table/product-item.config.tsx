import config from "@/services/table/const";
import { currencyFormat, dateFormat } from "@/utils";
import type { ProductItemRow } from "@/services/types/reports";

const createTableConfig = ({
  filter,
  lockedFilter,
  lockOutlet,
}: {
  filter?: Record<string, unknown>;
  lockedFilter?: Record<string, unknown>;
  /** Mode tab detail outlet — kolom Outlet disembunyikan karena sudah terkunci. */
  lockOutlet?: boolean;
}) => ({
  ...config,
  url: "/report/franchise/product-item",
  filter,
  lockedFilter,
  columns: {
    date: {
      title: "Date",
      sortable: true,
      component: (row: ProductItemRow) => (
        <span className='text-sm'>
          {row?.date ? dateFormat(row.date, "DD/MM/YYYY") : "-"}
        </span>
      ),
    },
    ...(lockOutlet
      ? {}
      : {
          outlet: {
            title: "Outlet",
            sortable: true,
            component: (row: ProductItemRow) => (
              <span className='text-sm'>{row?.outlet ?? "-"}</span>
            ),
          },
        }),
    menu: {
      title: "Menu",
      sortable: true,
      component: (row: ProductItemRow) => (
        <span className='font-semibold text-sm'>{row?.menu ?? "-"}</span>
      ),
    },
    category: {
      title: "Category",
      sortable: true,
      component: (row: ProductItemRow) => (
        <span className='font-semibold text-sm'>{row?.category ?? "-"}</span>
      ),
    },
    paid_qty: {
      title: "Paid Qty",
      align: "center",
      class: "text-center font-semibold",
      component: (row: ProductItemRow) => row?.paid_qty ?? 0,
    },
    outstanding_qty: {
      title: "Outstanding Qty",
      align: "center",
      class: "text-center font-semibold",
      component: (row: ProductItemRow) => row?.outstanding_qty ?? 0,
    },
    total_qty: {
      title: "Total Qty",
      align: "center",
      class: "text-center font-semibold",
      component: (row: ProductItemRow) => row?.total_qty ?? 0,
    },
    unit_nett: {
      title: "Unit Price",
      align: "right",
      class: "text-right font-mono font-medium",
      component: (row: ProductItemRow) => currencyFormat(row?.unit_nett),
    },
    paid_nett: {
      title: "Paid Nett",
      align: "right",
      class: "text-right font-mono font-medium",
      component: (row: ProductItemRow) => currencyFormat(row?.paid_nett),
    },
    outstanding_nett: {
      title: "Outstanding Nett",
      align: "right",
      class: "text-right font-mono font-medium",
      component: (row: ProductItemRow) => currencyFormat(row?.outstanding_nett),
    },
    total_nett: {
      title: "Total Nett",
      align: "right",
      class: "text-right font-mono font-medium",
      component: (row: ProductItemRow) => currencyFormat(row?.total_nett),
    },
  },
});

export default createTableConfig;
