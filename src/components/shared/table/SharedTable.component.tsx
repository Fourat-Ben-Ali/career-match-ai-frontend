import type { ReactElement } from "react";
import { DataTable } from "primereact/datatable";
import type {
  DataTableProps,
  DataTableValueArray,
} from "primereact/datatable";
import { classNames } from "primereact/utils";
import styles from "./SharedTable.module.css";

const SharedTable = <TValue extends DataTableValueArray,>({
  className,
  ...props
}: DataTableProps<TValue>): ReactElement => (
  <DataTable
    {...props}
    className={classNames(styles.table, className)}
    scrollable={props.scrollable ?? true}
  />
);

export default SharedTable;
