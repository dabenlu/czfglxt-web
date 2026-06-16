// 初始数据
import { Property, Tenant, Equipment, RentRecord, MaintenanceRecord, Contract, UtilityBill, RentReceipt, ContractTemplate, SmartMeter, MeterReading, MeterReadingRule, Landlord } from '../types';

// 房东数据
export const initialLandlords: Landlord[] = [];

// 房源数据
export const initialProperties: Property[] = [];

// 租户数据
export const initialTenants: Tenant[] = [];

// 设备数据
export const initialEquipment: Equipment[] = [];

// 维护记录数据
export const initialMaintenanceRecords: MaintenanceRecord[] = [];

// 合同数据
export const initialContracts: Contract[] = [];

// 租金记录数据
export const initialRentRecords: RentRecord[] = [];

// 智能水电表数据
export const initialSmartMeters: SmartMeter[] = [];

// 抄表规则数据
export const initialMeterReadingRules: MeterReadingRule[] = [];

// 抄表记录数据
export const initialMeterReadings: MeterReading[] = [];

// 水电费账单数据
export const initialUtilityBills: UtilityBill[] = [];

// 房租缴费单数据
export const initialRentReceipts: RentReceipt[] = [];

// 合同模板数据
const _createdAt = new Date().toISOString();
export const initialContractTemplates: ContractTemplate[] = [
  {
    id: '1',
    name: '标准房屋租赁合同',
    createdAt: _createdAt,
    updatedAt: _createdAt,
    content: `房屋租赁合同

合同编号：{contractNumber}

甲方（出租人）：{landlordName}  身份证号：{landlordIdCard}  联系电话：{landlordPhone}
乙方（承租人）：{tenantName}  身份证号：{tenantIdCard}  联系电话：{tenantPhone}

根据《中华人民共和国合同法》及相关法律法规的规定，甲乙双方在平等、自愿、公平、诚实信用的基础上，就房屋租赁事宜达成如下协议：

第一条 房屋基本情况
1. 房屋坐落于：{propertyAddress}
2. 房屋建筑面积：{propertyArea}平方米
3. 房屋户型：{propertyType}
4. 房屋用途：居住

第二条 房屋设施设备
该房屋配备的设施设备如下：{propertyFacilities}

第三条 租赁期限
1. 租赁期限自{startDate}起至{endDate}止，共计{leaseMonths}个月。
2. 租赁期满，乙方如需续租，应在租赁期满前30日通知甲方，经甲方同意后，双方重新签订租赁合同。

第四条 租金及支付方式
1. 房屋月租金为人民币{monthlyRent}元（大写：{monthlyRentText}）。
2. 租金支付方式：{paymentCycle}。
3. 乙方应在每个支付周期的前5日内支付当期租金。

第五条 押金
1. 乙方应向甲方支付押金人民币{deposit}元（大写：{depositText}），作为房屋及设施设备的保证金。
2. 租赁期满，乙方结清所有费用并完好归还房屋及设施设备后，甲方应在3个工作日内退还押金。

第六条 相关费用
1. 租赁期间，乙方承担以下费用：水费、电费、燃气费、上网费、卫生费、物业费等。
2. 乙方应按时缴纳上述费用，逾期未缴造成的后果由乙方承担。

第七条 房屋使用及维护
1. 乙方应合理使用房屋及设施设备，不得损坏。
2. 因乙方使用不当造成房屋及设施设备损坏的，乙方应负责修复或赔偿。
3. 乙方如需对房屋进行装修或改造，应事先征得甲方同意。

第八条 违约责任
1. 甲方未按约定提供房屋的，应向乙方支付违约金。
2. 乙方未按约定支付租金的，每逾期一日，应按日租金的5%支付违约金。
3. 乙方擅自解除合同的，押金不予退还。

第九条 争议解决
本合同履行过程中如发生争议，双方应协商解决；协商不成的，可向房屋所在地人民法院提起诉讼。

第十条 其他约定
{otherTerms}

本合同一式两份，甲乙双方各执一份，具有同等法律效力。

甲方（签字）：____________________          乙方（签字）：____________________
日期：{signDate}                           日期：{signDate}`
  },
  {
    id: '2',
    name: '简易房屋租赁合同',
    createdAt: _createdAt,
    updatedAt: _createdAt,
    content: `房屋租赁合同

合同编号：{contractNumber}

出租方（甲方）：{landlordName}  承租方（乙方）：{tenantName}

一、租赁房屋
甲方将位于{propertyAddress}的房屋出租给乙方使用。

二、房屋设施设备
该房屋配备的设施设备如下：{propertyFacilities}

三、租赁期限
租赁期限为{leaseMonths}个月，自{startDate}起至{endDate}止。

四、租金及支付方式
1. 月租金为人民币{monthlyRent}元。
2. 支付方式：{paymentCycle}。

五、押金
乙方应向甲方支付押金人民币{deposit}元，租赁期满后如无违约行为，押金无息退还。

六、双方权利义务
1. 甲方应保证房屋及设施设备完好。
2. 乙方应按时支付租金，合理使用房屋。
3. 乙方应承担租赁期间的水电费、物业费等费用。

七、违约责任
任何一方违反本合同，应承担相应的违约责任。

八、其他
本合同一式两份，双方各执一份，自签字之日起生效。

甲方签字：____________________          乙方签字：____________________
日期：{signDate}                           日期：{signDate}`
  },
  {
    id: '3',
    name: '自建房租赁合同',
    createdAt: _createdAt,
    updatedAt: _createdAt,
    content: `房屋租赁合同

合同编号：{contractNumber}

本合同双方当事人：

出租方（以下简称甲方）：{landlordName}  身份证号码：{landlordIdCard}

承租方（以下简称乙方）：{tenantName}    身份证号码：{tenantIdCard}

根据《中华人民共和国民法典》、《中华人民共和国城市房地产管理法》及其他有关法律法规规定，在平等、自愿、协商一致的基础上，甲乙双方就下列房屋的租赁达成如下协议：

第一条 房屋基本情况：

甲方房屋（以下简称房屋）落坐于本市{propertyAddress}，建筑面积{propertyArea}平方米，户型{propertyType}的居住房屋出租给乙方。

第二条 房屋设施设备
该房屋配备的设施设备如下：{propertyFacilities}

初始读数：水{initialWaterMeter}吨，电{initialElectricityMeter}度，燃气______方。

第三条 租赁期限：

租赁期限自{startDate}起至{endDate}止，共{leaseMonths}个月。租赁期满后，本合同即终止，届时乙方需将房屋退还甲方，如乙方要求继续租赁，则须提前一个月向甲方提出申请，双方可以对租金、期限重新协商后，签订新的租赁合同。

第四条 租金：

该房屋每月租金为{monthlyRentText}（¥{monthlyRent}）。租金以现金转账方式支付；双方协定首付______个月，另付{depositText}（¥{deposit}）押金，以后按每{paymentCycle}结算一次，提前五天支付下次房租，押金不变。

第五条 其他费用：

乙方在房屋租赁期间，所用的物业费、电、燃气、水、网络有线电视等各项费用由乙方支付，并由乙方承担延期付款的违约责任。

第六条 甲方责任：

1. 保证房屋设施正常使用，在租赁期间，若设备自然损坏，甲方负责修理；若设备人为损坏则由乙方负责修理或赔偿损失；
2. 在租赁期间甲方不得无故收回房屋，如甲方中途收回，必须赔偿乙方1个月的房屋租金作为违约金。

第七条 乙方责任：

1. 乙方应按规定交付房租、押金和各项费用；
2. 乙方若要增加设施或其他装修必须征得甲方同意，并自行承担所有费用；
3. 租赁期间乙方不得中途退房，如需退房，乙方必须赔偿1个月的房屋租金作为违约金；
4. 乙方不得在租赁的房屋内从事违法违规活动，要严格遵守物业管理和治安管理有关规定，否则后果自负，甲方有权终止合同；
5. 乙方在租赁期间内的人身和财产安全由乙方自行负责；
6. 在租赁期内，乙方是该房屋的实际管理人，该房屋内发生的所有安全事故均由乙方来承担，与甲方无关；包括但不限于：高空抛物、水电燃气等使用不当，在房间内摔倒，给乙方及同住人造成的人身伤害，甲方不承担任何责任；
7. 乙方若利用此房从事非法活动或拖欠房租超过15天则甲方有权立即无条件收回此房屋；
8. 根据《中华人民共和国消防法》等法律法规，严禁乙方电动车楼内充电，若违反相关规定引发任何安全事故及连带责任，乙方自行承担，甲方将不承担任何责任。

第八条：

甲、乙双方在租赁期内不得将房屋转租给他人使用，双方应到该房屋所在地的社区事务受理服务中心办理房屋租赁合同登记备案；双方在租赁期内若发生争议，应先友好协商，如协商不成，可向人民调解委员会申请调解，调解不成，可向当地人民法院提起诉讼。

第九条：

乙方逾期不支付租金累计超过10天或者乙方欠缴应承担的费用累计超过500元，甲方可通知乙方解除合同并有权要求乙方赔偿损失。本合同一式两份，甲、乙双方各持一份，均具有法律效力。

第十条 补充条款：

{otherTerms}

甲方：{landlordName}    乙方：{tenantName}

地址：  地址：

电话：{landlordPhone}   电话：{tenantPhone}

签约日期：{signDate}    签约日期：{signDate}`
  },
  {
    id: '4',
    name: '常用房屋租赁合同',
    createdAt: _createdAt,
    updatedAt: _createdAt,
    content: `房屋租赁合同

合同编号：{contractNumber}

出租方（甲方）：{landlordName}  身份证号：{landlordIdCard}  联系电话：{landlordPhone}
承租方（乙方）：{tenantName}  身份证号：{tenantIdCard}  联系电话：{tenantPhone}

甲、乙双方就房屋租赁事宜，达成如下协议：

一、房屋基本信息
1. 房屋地址：{propertyAddress}
2. 房屋面积：{propertyArea}平方米
3. 房屋户型：{propertyType}

二、房屋设施
房屋配备设施：{propertyFacilities}

三、租赁期限
租赁期限自{startDate}起至{endDate}止，共计{leaseMonths}个月。

四、租金及支付方式
1. 月租金：人民币{monthlyRent}元（大写：{monthlyRentText}）
2. 支付方式：{paymentCycle}
3. 押金：人民币{deposit}元（大写：{depositText}）

五、相关费用
租赁期间，乙方承担水、电、燃气、网络、物业等费用。

六、双方权利义务
1. 甲方应保证房屋及设施完好。
2. 乙方应按时支付租金，爱护房屋及设施。
3. 乙方不得擅自改变房屋结构，如需装修需经甲方同意。

七、违约责任
1. 甲方违约，需退还押金并赔偿乙方损失。
2. 乙方违约，押金不予退还。

八、争议解决
如有争议，双方协商解决；协商不成，可向法院起诉。

九、其他约定
{otherTerms}

本合同一式两份，双方各执一份，签字生效。

甲方（签字）：____________________  乙方（签字）：____________________
日期：{signDate}                  日期：{signDate}`
  }
];

// 初始费用设置数据
export const initialFeeSettings: any[] = [];

// 初始自动生成规则数据
export const initialBillGenerationRules: any[] = [];
