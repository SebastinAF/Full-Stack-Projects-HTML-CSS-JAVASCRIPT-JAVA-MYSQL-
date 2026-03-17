package passwordgenerator.controller;

import passwordgenerator.model.Password;
import passwordgenerator.service.PasswordService;

import javax.servlet.ServletException;
import javax.servlet.http.*;
import java.io.IOException;
import java.io.PrintWriter;

public class PasswordServlet extends HttpServlet {

    private PasswordService passwordService = new PasswordService();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {

        int length = Integer.parseInt(request.getParameter("length"));

        String generatedPassword = passwordService.generatePassword(length);

        while (passwordService.isPasswordExits(generatedPassword))
            generatedPassword = passwordService.generatePassword(length);

        Password password = passwordService.savePassword(generatedPassword);

        response.setContentType("text/plain");
        PrintWriter out = response.getWriter();
        out.println(password.getPasswordValue());

    }
}