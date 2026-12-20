import pricing from "./pricing";
import slot from "./slot";
import orderNo from "./order-no";
import order from "./order";
import site from "./site";
import notify from "./notify";
import smsProvider from "./sms-provider";
import exportService from "./export";
import catalog from "./catalog";
import inventory from "./inventory";
import customer from "./customer";
import referral from "./referral";
import payment from "./payment";
import pay from "./pay";
import wechatPay from "./wechat-pay";
import overdue from "./overdue";
import agreement from "./agreement";

export default {
  pricing,
  slot,
  "order-no": orderNo,
  order,
  site,
  notify,
  "sms-provider": smsProvider,
  export: exportService,
  catalog,
  inventory,
  customer,
  referral,
  payment,
  pay,
  "wechat-pay": wechatPay,
  overdue,
  agreement,
};
