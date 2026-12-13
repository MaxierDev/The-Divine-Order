import nodemailer from 'nodemailer' 

exports.handler = async (event, context) => {
    const params = new URLSearchParams(event.body ||'')

    const name = params.get('name') || 'Anonymous' 
    const email = params.get('email') || 'no-email@example.com'
    const subject = params.get('subject') || 'New Contact Form Submission'
    const message = params.get('message') || ""

    let testAccount = await nodemailer.createTestAccount()
    let transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email', 
        port: 587, 
        secure: false, 
        auth: {
            user: testAccount.user, 
            pass: testAccount.pass, 
        }
    })

    let info = await transporter.sendMail({
        from: email, 
        to: "maxierbusiness@gmail.com", 
        subject: subject,
        text: 'From ${name} (${email}\n\n${message}', 
    })

    console.log('Message sent: %s', info.messageId) 
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info))
    return { 
        statusCode: 200, 
        headers: { 'Content-Type': 'text/html'}, 
        body: `<h1>Thanks, ${name}!</h1> 
            <p>Your message has been sent.</p> 
            <a href="/contact.html">Go back</a>
            `,
    }
}