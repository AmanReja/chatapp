import React, { createContext, useContext, useState,useEffect } from "react";
import { useDispatch } from "react-redux";
import { addinvoice } from "../redux/action";
import { Company } from "./Company";
import { useNavigation } from "@react-navigation/native";


const CreateInvoiceFormContext = createContext(null);

export const CreateInvoiceFormProvider = ({ children }) => {
  const {company} = useContext(Company)

  const dispatch = useDispatch()
  // const navigation =useNavigation()


 

  const [payment, setPayment] = useState([{

  
    mode: "upi",
    remarks:"",
    amount:"",
    bank_id:null
  }]);
  
  const[number_prefix,setNumber_prefix] =useState({fx1: "INV",
    fx2: "1"})

  // useEffect(() => {
  //   setForm((prev) => ({
  //     ...prev,
  //     payments: [payment]
  //   }));
  // }, [payment]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      invoice_number_prefix: `${number_prefix.fx1}-${number_prefix.fx2}`
    }));
  }, [number_prefix]);


  const [form, setForm] = useState({
    invoice_number_prefix: "",
    items:[],
    customer_ids: [],
    invoice_date: "",
    due_date:"",
    reference:"",
    total_tax:"" ,
    round_off : false,
    invoice_type : "regular",
    payments : [],
    additional_charges: [
      {
        charge_name: "Shipping",
        amount:"" ,
        tax_percent: ""
      },
      {
        charge_name: "Packing",
        amount: "",
        tax_percent: ""
      }
    ],
    extra_discount : null,
    selected_bank_id:null,
    signature_id:"",              
    note:"",
    terms:"",
    attachment_name:"",
    attachment_url:""





  


  





  });


  const resetForm = () => {
    setPayment([
      {
        mode: "upi",
        remarks: "",
        amount: "",
        bank_id: null
      }
    ]);
  
    setNumber_prefix({
      fx1: "INV",
      fx2: "1"
    });
  
    setForm({
      invoice_number_prefix: "",
      items: [],
      customer_ids: [],
      invoice_date: "",
      due_date: "",
      reference: "",
      total_tax: "",
      round_off: false,
      invoice_type: "regular",
      payments: payment,
      additional_charges: [
        {
          charge_name: "Shipping",
          amount: "",
          tax_percent: ""
        },
        {
          charge_name: "Packing",
          amount: "",
          tax_percent: ""
        }
      ]
    });
  };
  

  
  const postinvoice = async()=>{
    try {
      dispatch(addinvoice(form,company.companyName))

    } catch (error) {
    
      console.log(error);

    } finally{
      resetForm()
    }

  
    
  }








  return (
    <CreateInvoiceFormContext.Provider
      value={{
        form,
        setForm,
        payment,
        setPayment,
        number_prefix,
        setNumber_prefix,
        postinvoice
      }}
    >
      {children}
    </CreateInvoiceFormContext.Provider>
  );
};

// ===== CUSTOM HOOK =====
export const useCreateInvoiceForm = () =>
  useContext(CreateInvoiceFormContext);
