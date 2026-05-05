{
  "version": "1.2",
  "exportDate": "2026-05-03T03:28:09.962Z",
  "data": {
    "users": [
      {
        "id": "1",
        "username": "admin",
        "password": "admin123",
        "name": "管理员",
        "phone": "13800138000",
        "email": "admin@example.com",
        "role": "admin",
        "createdAt": "2026-04-17T04:41:32.972Z",
        "updatedAt": "2026-04-17T04:41:32.972Z"
      }
    ],
    "properties": [
      {
        "name": "301",
        "address": "丙洲渡仔头里111号",
        "type": "自建房",
        "area": 86,
        "layout": "两室一厅两卫",
        "status": "已出租",
        "facilities": [
          "热水器",
          "空调",
          "冰箱",
          "洗衣机",
          "家具",
          "宽带"
        ],
        "filter": {
          "name": "",
          "type": "",
          "status": ""
        },
        "id": "1777771692210-hnwaprr",
        "createdAt": "2026-05-03T01:28:12.210Z",
        "updatedAt": "2026-05-03T01:36:26.095Z"
      },
      {
        "name": "401",
        "address": "丙洲渡仔头里111号",
        "type": "自建房",
        "area": 86,
        "layout": "两室一厅两卫",
        "status": "已出租",
        "facilities": [
          "热水器",
          "空调",
          "冰箱",
          "洗衣机",
          "宽带",
          "家具"
        ],
        "filter": {
          "name": "",
          "type": "",
          "status": ""
        },
        "id": "1777771764265-p8o1boh",
        "createdAt": "2026-05-03T01:29:24.265Z",
        "updatedAt": "2026-05-03T01:38:27.766Z"
      },
      {
        "name": "503",
        "address": "漳州融信壹号府",
        "type": "小区住宅",
        "area": 93,
        "layout": "复式",
        "status": "已出租",
        "facilities": [],
        "filter": {
          "name": "",
          "type": "",
          "status": ""
        },
        "id": "1777771822753-c92w9cw",
        "createdAt": "2026-05-03T01:30:22.753Z",
        "updatedAt": "2026-05-03T01:30:22.753Z"
      },
      {
        "name": "111号庭院",
        "address": "丙洲渡仔头里111号庭院",
        "type": "自建房",
        "area": 2,
        "layout": "其他",
        "status": "已出租",
        "facilities": [],
        "filter": {
          "name": "",
          "type": "",
          "status": ""
        },
        "id": "1777778367722-42cvihy",
        "createdAt": "2026-05-03T03:19:27.722Z",
        "updatedAt": "2026-05-03T03:25:20.423Z"
      }
    ],
    "tenants": [
      {
        "name": "胡建辉",
        "phone": "15658727222",
        "gender": "男",
        "idCard": "411526199604022614",
        "propertyId": "1777771692210-hnwaprr",
        "status": "已入住",
        "filter": {
          "name": "",
          "phone": "",
          "status": ""
        },
        "id": "1777771912636-mdzavma",
        "createdAt": "2026-05-03T01:31:52.636Z",
        "updatedAt": "2026-05-03T01:31:52.636Z"
      },
      {
        "name": "张军",
        "phone": "19972169884",
        "gender": "男",
        "idCard": "420113198209080817",
        "propertyId": "1777771764265-p8o1boh",
        "status": "已入住",
        "filter": {
          "name": "",
          "phone": "",
          "status": ""
        },
        "id": "1777771971818-s8rkwnz",
        "createdAt": "2026-05-03T01:32:51.818Z",
        "updatedAt": "2026-05-03T01:32:51.818Z"
      }
    ],
    "contracts": [
      {
        "propertyId": "1777771692210-hnwaprr",
        "tenantId": "1777771912636-mdzavma",
        "landlordId": "1777772017930-ji5fvk2",
        "contractNumber": "HT20251101-01",
        "templateId": "3",
        "startDate": "2025-11-01",
        "endDate": "2026-10-31",
        "monthlyRent": 1200,
        "deposit": 1200,
        "paymentCycle": "月付",
        "status": "有效",
        "terms": "1、租赁期内，承租人不得在房屋内使用明火灶具及其他明火器具。\n2、租赁期内，承租人不得在房屋内饲养任何宠物。",
        "initialWaterMeter": 0,
        "initialElectricityMeter": 0,
        "facilities": [
          "热水器",
          "空调",
          "冰箱",
          "洗衣机",
          "家具",
          "宽带"
        ],
        "billGenerationDay": 1,
        "billPaymentDueDay": 15,
        "includedUtilities": [],
        "waterRate": "5",
        "electricityRate": "1",
        "internetAmount": 0,
        "sanitationAmount": 0,
        "propertyFeeAmount": 0,
        "filter": {
          "contractNumber": "",
          "propertyId": "",
          "tenantId": "",
          "status": ""
        },
        "id": "1777772186095-0ubkxe1",
        "createdAt": "2026-05-03T01:36:26.095Z",
        "updatedAt": "2026-05-03T01:36:26.095Z"
      },
      {
        "propertyId": "1777771764265-p8o1boh",
        "tenantId": "1777771971818-s8rkwnz",
        "landlordId": "1777772017930-ji5fvk2",
        "contractNumber": "HT20260307-01",
        "templateId": "3",
        "startDate": "2026-03-07",
        "endDate": "2027-03-06",
        "monthlyRent": 1300,
        "deposit": 1300,
        "paymentCycle": "月付",
        "status": "有效",
        "terms": "1、租赁期内，承租人不得在房屋内使用明火灶具及其他明火器具。\n2、租赁期内，承租人不得在房屋内饲养任何宠物。",
        "initialWaterMeter": 0,
        "initialElectricityMeter": 0,
        "facilities": [
          "热水器",
          "空调",
          "冰箱",
          "洗衣机",
          "宽带",
          "家具"
        ],
        "billGenerationDay": 1,
        "billPaymentDueDay": 15,
        "includedUtilities": [],
        "waterRate": "5",
        "electricityRate": "1",
        "internetAmount": 0,
        "sanitationAmount": 0,
        "propertyFeeAmount": 0,
        "filter": {
          "contractNumber": "",
          "propertyId": "",
          "tenantId": "",
          "status": ""
        },
        "id": "1777772307766-om7ru1m",
        "createdAt": "2026-05-03T01:38:27.766Z",
        "updatedAt": "2026-05-03T01:38:27.766Z"
      }
    ],
    "rentRecords": [],
    "equipment": [],
    "maintenanceRecords": [],
    "utilityBills": [
      {
        "propertyId": "1777771692210-hnwaprr",
        "tenantId": "1777771912636-mdzavma",
        "contractId": "1777772186095-0ubkxe1",
        "period": "2026-05",
        "startDate": "2026-04-01",
        "endDate": "2026-04-30",
        "previousWaterMeter": 48,
        "currentWaterMeter": 55,
        "previousElectricityMeter": 1731,
        "currentElectricityMeter": 1915,
        "electricityUsage": 184,
        "waterUsage": 7,
        "electricityRate": 1,
        "waterRate": 5,
        "electricityAmount": 184,
        "waterAmount": 35,
        "totalAmount": 219,
        "status": "未支付",
        "dueDate": "",
        "billDate": "2026-05-01",
        "paymentDate": "",
        "id": "1777772420412-m78shii",
        "createdAt": "2026-05-03T01:40:20.412Z",
        "updatedAt": "2026-05-03T01:40:20.412Z"
      }
    ],
    "rentReceipts": [
      {
        "propertyId": "1777771692210-hnwaprr",
        "tenantId": "1777771912636-mdzavma",
        "contractId": "1777772186095-0ubkxe1",
        "periodType": "monthly",
        "period": "2026-05",
        "startDate": "2026-05-01",
        "endDate": "2026-05-30",
        "propertyNumber": "",
        "rentAmount": 1200,
        "waterUsage": 7,
        "waterRate": 5,
        "waterAmount": 35,
        "electricityUsage": 184,
        "electricityRate": 1,
        "electricityAmount": 184,
        "internetAmount": 0,
        "sanitationAmount": 0,
        "propertyFeeAmount": 0,
        "totalAmount": 1419,
        "status": "未支付",
        "issueDate": "2026-05-03",
        "billDate": "2026-05-03",
        "paymentDate": "",
        "month": "2026-05",
        "id": "1777772769319-sk09jy9",
        "createdAt": "2026-05-03T01:46:09.319Z",
        "updatedAt": "2026-05-03T01:46:09.319Z"
      }
    ],
    "contractTemplates": [
      {
        "id": "1",
        "name": "标准房屋租赁合同",
        "content": "房屋租赁合同\n\n合同编号：{contractNumber}\n\n甲方（出租人）：{landlordName}  身份证号：{landlordIdCard}  联系电话：{landlordPhone}\n乙方（承租人）：{tenantName}  身份证号：{tenantIdCard}  联系电话：{tenantPhone}\n\n根据《中华人民共和国合同法》及相关法律法规的规定，甲乙双方在平等、自愿、公平、诚实信用的基础上，就房屋租赁事宜达成如下协议：\n\n第一条 房屋基本情况\n1. 房屋坐落于：{propertyAddress}\n2. 房屋建筑面积：{propertyArea}平方米\n3. 房屋户型：{propertyType}\n4. 房屋用途：居住\n\n第二条 房屋设施设备\n该房屋配备的设施设备如下：{propertyFacilities}\n\n第三条 租赁期限\n1. 租赁期限自{startDate}起至{endDate}止，共计{leaseMonths}个月。\n2. 租赁期满，乙方如需续租，应在租赁期满前30日通知甲方，经甲方同意后，双方重新签订租赁合同。\n\n第四条 租金及支付方式\n1. 房屋月租金为人民币{monthlyRent}元（大写：{monthlyRentText}）。\n2. 租金支付方式：{paymentCycle}。\n3. 乙方应在每个支付周期的前5日内支付当期租金。\n\n第五条 押金\n1. 乙方应向甲方支付押金人民币{deposit}元（大写：{depositText}），作为房屋及设施设备的保证金。\n2. 租赁期满，乙方结清所有费用并完好归还房屋及设施设备后，甲方应在3个工作日内退还押金。\n\n第六条 相关费用\n1. 租赁期间，乙方承担以下费用：水费、电费、燃气费、上网费、卫生费、物业费等。\n2. 乙方应按时缴纳上述费用，逾期未缴造成的后果由乙方承担。\n\n第七条 房屋使用及维护\n1. 乙方应合理使用房屋及设施设备，不得损坏。\n2. 因乙方使用不当造成房屋及设施设备损坏的，乙方应负责修复或赔偿。\n3. 乙方如需对房屋进行装修或改造，应事先征得甲方同意。\n\n第八条 违约责任\n1. 甲方未按约定提供房屋的，应向乙方支付违约金。\n2. 乙方未按约定支付租金的，每逾期一日，应按日租金的5%支付违约金。\n3. 乙方擅自解除合同的，押金不予退还。\n\n第九条 争议解决\n本合同履行过程中如发生争议，双方应协商解决；协商不成的，可向房屋所在地人民法院提起诉讼。\n\n第十条 其他约定\n{otherTerms}\n\n本合同一式两份，甲乙双方各执一份，具有同等法律效力。\n\n甲方（签字）：____________________          乙方（签字）：____________________\n日期：{signDate}                           日期：{signDate}"
      },
      {
        "id": "2",
        "name": "简易房屋租赁合同",
        "content": "房屋租赁合同\n\n合同编号：{contractNumber}\n\n出租方（甲方）：{landlordName}  承租方（乙方）：{tenantName}\n\n一、租赁房屋\n甲方将位于{propertyAddress}的房屋出租给乙方使用。\n\n二、房屋设施设备\n该房屋配备的设施设备如下：{propertyFacilities}\n\n三、租赁期限\n租赁期限为{leaseMonths}个月，自{startDate}起至{endDate}止。\n\n四、租金及支付方式\n1. 月租金为人民币{monthlyRent}元。\n2. 支付方式：{paymentCycle}。\n\n五、押金\n乙方应向甲方支付押金人民币{deposit}元，租赁期满后如无违约行为，押金无息退还。\n\n六、双方权利义务\n1. 甲方应保证房屋及设施设备完好。\n2. 乙方应按时支付租金，合理使用房屋。\n3. 乙方应承担租赁期间的水电费、物业费等费用。\n\n七、违约责任\n任何一方违反本合同，应承担相应的违约责任。\n\n八、其他\n本合同一式两份，双方各执一份，自签字之日起生效。\n\n甲方签字：____________________          乙方签字：____________________\n日期：{signDate}                           日期：{signDate}"
      },
      {
        "id": "3",
        "name": "自建房租赁合同",
        "content": "房屋租赁合同\n\n合同编号：{contractNumber}\n\n本合同双方当事人：\n\n出租方（以下简称甲方）：{landlordName}  身份证号码：{landlordIdCard}\n\n承租方（以下简称乙方）：{tenantName}    身份证号码：{tenantIdCard}\n\n根据《中华人民共和国民法典》、《中华人民共和国城市房地产管理法》及其他有关法律法规规定，在平等、自愿、协商一致的基础上，甲乙双方就下列房屋的租赁达成如下协议：\n\n第一条 房屋基本情况：\n\n甲方房屋（以下简称房屋）落坐于本市{propertyAddress}，建筑面积{propertyArea}平方米，户型{propertyType}的居住房屋出租给乙方。\n\n第二条 房屋设施设备\n该房屋配备的设施设备如下：{propertyFacilities}\n\n初始读数：水{initialWaterMeter}吨，电{initialElectricityMeter}度，燃气______方。\n\n第三条 租赁期限：\n\n租赁期限自{startDate}起至{endDate}止，共{leaseMonths}个月。租赁期满后，本合同即终止，届时乙方需将房屋退还甲方，如乙方要求继续租赁，则须提前一个月向甲方提出申请，双方可以对租金、期限重新协商后，签订新的租赁合同。\n\n第四条 租金：\n\n该房屋每月租金为{monthlyRentText}（¥{monthlyRent}）。租金以现金转账方式支付；双方协定首付______个月，另付{depositText}（¥{deposit}）押金，以后按每{paymentCycle}结算一次，提前五天支付下次房租，押金不变。\n\n第五条 其他费用：\n\n乙方在房屋租赁期间，所用的物业费、电、燃气、水、网络有线电视等各项费用由乙方支付，并由乙方承担延期付款的违约责任。\n\n第六条 甲方责任：\n\n1. 保证房屋设施正常使用，在租赁期间，若设备自然损坏，甲方负责修理；若设备人为损坏则由乙方负责修理或赔偿损失；\n2. 在租赁期间甲方不得无故收回房屋，如甲方中途收回，必须赔偿乙方1个月的房屋租金作为违约金。\n\n第七条 乙方责任：\n\n1. 乙方应按规定交付房租、押金和各项费用；\n2. 乙方若要增加设施或其他装修必须征得甲方同意，并自行承担所有费用；\n3. 租赁期间乙方不得中途退房，如需退房，乙方必须赔偿1个月的房屋租金作为违约金；\n4. 乙方不得在租赁的房屋内从事违法违规活动，要严格遵守物业管理和治安管理有关规定，否则后果自负，甲方有权终止合同；\n5. 乙方在租赁期间内的人身和财产安全由乙方自行负责；\n6. 在租赁期内，乙方是该房屋的实际管理人，该房屋内发生的所有安全事故均由乙方来承担，与甲方无关；包括但不限于：高空抛物、水电燃气等使用不当，在房间内摔倒，给乙方及同住人造成的人身伤害，甲方不承担任何责任；\n7. 乙方若利用此房从事非法活动或拖欠房租超过15天则甲方有权立即无条件收回此房屋；\n8. 根据《中华人民共和国消防法》等法律法规，严禁乙方电动车楼内充电，若违反相关规定引发任何安全事故及连带责任，乙方自行承担，甲方将不承担任何责任。\n\n第八条：\n\n甲、乙双方在租赁期内不得将房屋转租给他人使用，双方应到该房屋所在地的社区事务受理服务中心办理房屋租赁合同登记备案；双方在租赁期内若发生争议，应先友好协商，如协商不成，可向人民调解委员会申请调解，调解不成，可向当地人民法院提起诉讼。\n\n第九条：\n\n乙方逾期不支付租金累计超过10天或者乙方欠缴应承担的费用累计超过500元，甲方可通知乙方解除合同并有权要求乙方赔偿损失。本合同一式两份，甲、乙双方各持一份，均具有法律效力。\n\n第十条 补充条款：\n\n{otherTerms}\n\n甲方：{landlordName}    乙方：{tenantName}\n\n地址：  地址：\n\n电话：{landlordPhone}   电话：{tenantPhone}\n\n签约日期：{signDate}    签约日期：{signDate}"
      },
      {
        "id": "4",
        "name": "常用房屋租赁合同",
        "content": "房屋租赁合同\n\n合同编号：{contractNumber}\n\n出租方（甲方）：{landlordName}  身份证号：{landlordIdCard}  联系电话：{landlordPhone}\n承租方（乙方）：{tenantName}  身份证号：{tenantIdCard}  联系电话：{tenantPhone}\n\n甲、乙双方就房屋租赁事宜，达成如下协议：\n\n一、房屋基本信息\n1. 房屋地址：{propertyAddress}\n2. 房屋面积：{propertyArea}平方米\n3. 房屋户型：{propertyType}\n\n二、房屋设施\n房屋配备设施：{propertyFacilities}\n\n三、租赁期限\n租赁期限自{startDate}起至{endDate}止，共计{leaseMonths}个月。\n\n四、租金及支付方式\n1. 月租金：人民币{monthlyRent}元（大写：{monthlyRentText}）\n2. 支付方式：{paymentCycle}\n3. 押金：人民币{deposit}元（大写：{depositText}）\n\n五、相关费用\n租赁期间，乙方承担水、电、燃气、网络、物业等费用。\n\n六、双方权利义务\n1. 甲方应保证房屋及设施完好。\n2. 乙方应按时支付租金，爱护房屋及设施。\n3. 乙方不得擅自改变房屋结构，如需装修需经甲方同意。\n\n七、违约责任\n1. 甲方违约，需退还押金并赔偿乙方损失。\n2. 乙方违约，押金不予退还。\n\n八、争议解决\n如有争议，双方协商解决；协商不成，可向法院起诉。\n\n九、其他约定\n{otherTerms}\n\n本合同一式两份，双方各执一份，签字生效。\n\n甲方（签字）：____________________  乙方（签字）：____________________\n日期：{signDate}                  日期：{signDate}"
      }
    ],
    "smartMeters": [
      {
        "meterNumber": "301电表",
        "meterType": "electricity",
        "propertyId": "1777771692210-hnwaprr",
        "protocol": "modbus-rtu",
        "port": "",
        "baudRate": 9600,
        "slaveId": 1,
        "ipAddress": "",
        "deviceAddress": "",
        "status": "offline",
        "id": "1777772851207-as1tosm",
        "createdAt": "2026-05-03T01:47:31.207Z",
        "updatedAt": "2026-05-03T01:47:31.207Z"
      },
      {
        "meterNumber": "301水表",
        "meterType": "water",
        "propertyId": "1777771692210-hnwaprr",
        "protocol": "modbus-rtu",
        "port": "",
        "baudRate": 9600,
        "slaveId": 1,
        "ipAddress": "",
        "deviceAddress": "",
        "status": "offline",
        "id": "1777772861117-1jtezk4",
        "createdAt": "2026-05-03T01:47:41.117Z",
        "updatedAt": "2026-05-03T01:47:41.117Z"
      }
    ]
  }
}