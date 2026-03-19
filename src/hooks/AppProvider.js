import React from "react";
import { Provider } from "react-redux";
import { CompanyProvider } from "../Contexts/Company";
import { CreateInvoiceFormProvider } from "../Contexts/CreateInvoiceFormContext";
import store from "../Redux/store";

const AppProvider = ({ children }) => {
    return (
        <Provider store={store}>
            <CompanyProvider>
                <CreateInvoiceFormProvider>
                    {children}
                </CreateInvoiceFormProvider>

            </CompanyProvider>
        </Provider>
    );
};

export default AppProvider;